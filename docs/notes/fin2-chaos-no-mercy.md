# Final Part 2 · Cảnh 2 — Chaos Chill Guy dùng 4 đoạn UNO No Mercy (anh dặn 14/12/2026)

## Anh dặn (nguyên ý)
- Đoạn Chill hoá **Chaos** (cảnh 2) phải **CHÊM ĐƯỢC CẢ 4 PHÂN ĐOẠN "UNO No Mercy"** trong Kho VFX của Lab.
- Thay người: **Chill Guy = người TẤN CÔNG**, **Depressed = người ĂN ĐÒN**.
- **Effect dùng được NGUYÊN càng tốt** (chỉ xoá người gốc, đặt meme vào).

## ⭐ Dáng Chaos Chill (anh dặn 14/12 tối — LÀM SAU, xong cảnh 1 đã)
- 🖤 (anh 16/12, THAY bản "trưởng thành cơ bắp" bên dưới — 3 bản nháp đó anh không lấy) **DẠNG HẮC ÁM kiểu Gon nổi điên**: "giữ form đầu của Chill, còn lại nó hắc ám
  kiểu nét vẽ như này" (mẫu: Gon rage Netflix — bóng đen, mắt trắng phát sáng; bản phác mực r/HunterXHunter — thân đen nét cào, tóc dài bốc thẳng, tay dài, đứng dạng chân).
  Cả thân đen kịt nét mực cào xước, mắt TRẮNG phát sáng không con ngươi, lông lởm chởm bốc thẳng lên, tay dài móng sắc, áo quần chỉ còn mảnh rách. Model sheet: `tools/anime2d/ref/fin2/chaos_model.webp` (khi anh duyệt).
- Chaos Chill = **DẠNG TRƯỞNG THÀNH** của Chill Guy, kiểu Gon hoá người lớn trong Hunter x Hunter: cao lớn hẳn, cơ bắp,
  tai / lông dài bốc ngược lên, mặt vẫn là Chill Guy (mõm dài, mũi đen to, mắt lim dim → mở trừng). Lý do anh chọn: là dáng MỚI
  nên **vẽ linh hoạt** được mọi tư thế / góc (2D GPT model sheet riêng), thay cho "bóng đen viền đỏ giữ nguyên dáng Chill thường" ghi trong kịch bản.
- Chỉ lấy Ý (hoá trưởng thành, áp lực khủng khiếp, tóc dài bốc lên), KHÔNG chép thiết kế / áo / mặt của Gon — vẫn là Chill Guy (áo len xám rách, quần jean, giày đỏ…).
- Việc khi làm: model sheet `chaos_model` (GPT, skill `anime-2d` mục 3a, ref = `chill_model` + mô tả trưởng thành) → anh duyệt → các tư thế cho 2.3–2.7 + chỗ thay người trong 4 đoạn UNO.

## 4 đoạn trong Kho VFX (`meme-anime-lab/lab/kho-vfx.json`, nhóm `hon-loan`, đều "cần xoá tay khi dùng")
Nguồn: YouTube Shorts `smcNfL89brM` (When you win in UNO No Mercy — Legendary Jay). File: `D:\meme-anime-lab-videos\kho-vfx\<id>\cat.mp4` (+ R2 `kho-vfx`). Cả 4 là video DỌC 1440×2560.

| id | Tên trong Lab | Giây gốc | Dài | Trong clip có gì (soát 14/12) |
|---|---|---|---|---|
| `unm-vo` | vỡ đỏ | 36.5–42.2s | 5,7s | người cầm thẻ → bóng người rơi trong phòng trắng, loé → kính / mảnh VỠ tung, nổ ĐỎ + sét trắng → 1 người rơi giữa tâm nổ → bị bọc trong QUẢ CẦU ĐỎ |
| `unm-set` | mắt + sét | 42.2–47.2s | 5,0s | xoáy đỏ xanh → CẬN MẮT người thật → người áo choàng đỏ GIƠ TAY gọi sét → SÉT đánh xuống người đang ngồi co → khói tím → người đứng dậy trong khói |
| `unm-khoi` | khói tối + impact | 47.2–53.2s | 6,0s | mặt hét đổi màu âm bản → mặt cười → 1 người GỒNG phát sáng → cận mặt cháy trắng → dưới TRĂNG TRÒN 1 người nhảy lên tung cú đấm sáng xanh xuống → bóng đứng trước trăng / nguồn sáng |
| `unm-trang` | impact trắng, bóng đen | 54.2–59.9s | 5,7s | nổ lửa → khung vẽ tay manga (mắt đỏ, nét gạch) → 2 BÓNG ĐEN trên nền loé trắng: bóng nhỏ đấm vào bóng lớn → mây xoáy → NỔ TRẮNG toả tia → hố / mặt đất sau nổ |

## Em đề xuất xếp vào nhịp cảnh 2 (CHỜ ANH DUYỆT)
Bảng phân cảnh cảnh 2: `prompts/kich-ban/fin2-ket.md` (2.3 xích đứt hoá Chaos → 2.4 đấm vỡ khiên → 2.5 tràng đòn gãy chiêu → 2.6 quật Chud → 2.7 nện xuống đất).
| Nhịp | Đoạn | Ai vào chỗ nào |
|---|---|---|
| 2.3 hoá Chaos | `unm-set` | cận mắt = MẮT CHILL (mở ra trắng đỏ) · người ngồi co bị sét đánh = Chill bị xích, sét = aura bùng → đứng dậy trong khói = Chaos Chill. (Người áo choàng đỏ giơ tay = Depressed — trùng áo Akatsuki — đang ra lệnh, nếu anh muốn giữ) |
| 2.4 đấm vỡ khiên | `unm-vo` | bóng rơi / lao = Chaos Chill hiện sau lưng · kính vỡ + nổ đỏ = KHIÊN của Depressed vỡ · người rơi giữa tâm nổ + quả cầu đỏ = Depressed văng |
| 2.5 tràng đòn | `unm-khoi` | mặt hét âm bản = Depressed ăn đòn · người gồng phát sáng = Chaos Chill · nhảy dưới trăng đấm xuống = Chill · bóng trước trăng = Chill đứng trên Depressed |
| 2.7 nện xuống đất | `unm-trang` | bóng nhỏ đấm = Chill · bóng lớn = Depressed · nổ trắng → hố = cú nện cuối, Depressed dính chặt dưới hố |
(2.6 quật Chud không dùng đoạn nào — giữ như bảng phân cảnh.)

## Cách làm
- Skill `ghep-canh`: xoá người thật trong từng khung, tô meme vào CÙNG KIỂU khung đó (bảng màu, viền, bóng đen / trắng), giữ nguyên hiệu ứng. Chaos Chill = bóng đen viền đỏ, mắt trắng đỏ, vẫn nhận ra dáng / áo (chốt ở kịch bản). Depressed dùng hình 2D `tools/anime2d/ref/painmeow_*` hoặc bóng.
- Cảnh 2 là đoạn 2D → khung UNO chêm vào giữa, chỗ chuyển là cú cắt có chủ đích (loé trắng / impact / cận mắt), không hoà tan.

## Phải xử lý (em soát 14/12)
1. **Khung DỌC 9:16, phim NGANG 16:9.** Mỗi đoạn chọn 1 cách: cắt vùng ngang giữa (hợp cận mắt / nổ / impact — mất trên dưới) · hoặc giữ khung dọc giữa màn + 2 bên kéo dài nền hiệu ứng (khói, loé, tối). Không kéo méo.
2. **Chữ cháy cứng phải xoá**: phụ đề "Masaka…", "Yes!", "Avenge me!", "Legendary Jay!", "Andrew…", "You may try to escape", "It's futile", "Impossible!" + dòng ký tên "WRITTEN/DIRECTED/EDITED BY LEGENDARY JAY" (đoạn vỡ đỏ). Phim chỉ được có chữ TÊN CHIÊU.
3. **Người thật** trong mọi đoạn (mặt cận, thân, bóng) → xoá hết, không để lộ mép / tay người.
4. **Tiếng gốc** có giọng + nhạc → KHÔNG dùng giọng (luật 19/11); tiếng hiệu ứng tự lồng.
5. ⚠️ **Rủi ro bản quyền**: đây là video của kênh khác. Dùng hiệu ứng càng nguyên thì YouTube càng dễ đánh bản quyền / Content ID. Giảm rủi ro: xoá hết người + chữ, thay meme, đổi màu / lật / cắt nhịp, trộn hiệu ứng của mình. Anh quyết mức "nguyên" bao nhiêu.
