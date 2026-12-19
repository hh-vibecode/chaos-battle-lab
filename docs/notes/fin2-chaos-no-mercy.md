# Final Part 2 · Cảnh 2 — Chaos Chill Guy dùng 4 đoạn UNO No Mercy (anh dặn 14/12/2026)
> 🆕 (anh 19/12) "KHÔNG CẦN DÙNG HẾT", mà là HỌC cách nó slow, vận lực, hiệu ứng xung quanh → đã đưa vào câu lệnh Kling 2B (`tools/anime2d/fin2_1fg/kehoach_2b.py`, biến `ART`), thay cách cắt khung / thay người bên dưới.

## Anh dặn (nguyên ý)
- Đoạn Chill hoá **Chaos** (cảnh 2) phải **CHÊM ĐƯỢC CẢ 4 PHÂN ĐOẠN "UNO No Mercy"** trong Kho VFX của Lab.
- Thay người: **Chill Guy = người TẤN CÔNG**, **Depressed = người ĂN ĐÒN**.
- **Effect dùng được NGUYÊN càng tốt** (chỉ xoá người gốc, đặt meme vào).

## ⭐ Dáng Chaos Chill — ✅ ANH CHỐT 16/12 ("bản 2 ngầu đét")
- Model: `tools/anime2d/ref/fin2/chaos_model.webp` (phông xanh, dáng chồm lao sang phải). Mọi key vẽ mới lấy ảnh này làm `--ref`.
- = dạng **SULONG** (tộc Mink, One Piece) + **HẮC ÁM** (Gon nổi điên, HxH), nét Madhouse: thân CƠ BẮP đen kịt, cơ khắc bằng viền sáng TRẮNG sắc cạnh; bờm ĐEN dài viền trắng
  MỌC LIỀN từ đầu, gáy, vai, lưng, cẳng tay, tung ngược theo gió; mắt trắng loé không con ngươi; móng vuốt; cổ áo len rách, quần jean rách thành quần đùi, giày vải. Vệt đỏ thẫm rơi dọc.
- Giữ của Chill: mõm dài, mũi đen to, 2 tai, NỤ CƯỜI NHẾCH.
- Đã thử và anh chê, đừng quay lại: gầy trơ xương ("gầy quá, lực vào") · thân đen trơn như hình cắt · tóc dựng cột / tóc xoã rời ("tóc k gắn vào người") · dáng đứng thẳng.
- Chỉ lấy Ý, không chép nhân vật / đồ của HxH, One Piece.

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
- Skill `ghep-canh`: xoá người thật trong từng khung, tô meme vào CÙNG KIỂU khung đó (bảng màu, viền, bóng đen / trắng), giữ nguyên hiệu ứng. Chaos Chill = model chốt 16/12 (mục ⭐). Depressed dùng hình 2D `tools/anime2d/ref/painmeow_*` hoặc bóng.
- Cảnh 2 là đoạn 2D → khung UNO chêm vào giữa, chỗ chuyển là cú cắt có chủ đích (loé trắng / impact / cận mắt), không hoà tan.

## Phải xử lý (em soát 14/12)
1. **Khung DỌC 9:16, phim NGANG 16:9.** Mỗi đoạn chọn 1 cách: cắt vùng ngang giữa (hợp cận mắt / nổ / impact — mất trên dưới) · hoặc giữ khung dọc giữa màn + 2 bên kéo dài nền hiệu ứng (khói, loé, tối). Không kéo méo.
2. **Chữ cháy cứng phải xoá**: phụ đề "Masaka…", "Yes!", "Avenge me!", "Legendary Jay!", "Andrew…", "You may try to escape", "It's futile", "Impossible!" + dòng ký tên "WRITTEN/DIRECTED/EDITED BY LEGENDARY JAY" (đoạn vỡ đỏ). Phim chỉ được có chữ TÊN CHIÊU.
3. **Người thật** trong mọi đoạn (mặt cận, thân, bóng) → xoá hết, không để lộ mép / tay người.
4. **Tiếng gốc** có giọng + nhạc → KHÔNG dùng giọng (luật 19/11); tiếng hiệu ứng tự lồng.
5. ⚠️ **Rủi ro bản quyền**: đây là video của kênh khác. Dùng hiệu ứng càng nguyên thì YouTube càng dễ đánh bản quyền / Content ID. Giảm rủi ro: xoá hết người + chữ, thay meme, đổi màu / lật / cắt nhịp, trộn hiệu ứng của mình. Anh quyết mức "nguyên" bao nhiêu.

## 🧪 Thử AI THAY NGƯỜI trong clip UNO (16/12, `unm-trang`, CHỜ ANH XEM)
- Cách làm: cắt 4s clip dọc (bỏ chữ phụ đề) + 3 ảnh tham chiếu nền xám (Chaos, Depressed đứng, Depressed văng) → vidIQ MiniMax H3 `videoUrls` + `ingredients`, 768p, 16:9. Giá THẬT **48 credit / 4s** (sửa video tính cả giây clip gốc).
- ĐƯỢC: giữ đúng nhịp cắt + vụ nổ, tự nới dọc → ngang 16:9, Chaos đúng mẫu (bờm, mắt trắng, quần rách), đúng vai, không còn người thật.
- LỖI: (1) lúc 1,3–1,6s Depressed TRÔI VỀ PHÍA nắm đấm thay vì văng ra; (2) Depressed giữ y dáng ảnh tham chiếu, không thành bóng đen → trông như dán; (3) vụ nổ còn sót số "10" của clip gốc + vệt nối mờ bên phải; (4) nét gạch mực thô của clip gốc mất, thành nét sạch; (5) cận mặt Chaos dữ như sói, mất nụ cười nhếch của Chill.
- Rút ra cho lần sau: xoá số / logo trong clip TRƯỚC khi gửi; vai bị đánh gửi ảnh BÓNG ĐEN nếu muốn ra bóng đen; ghi rõ "already touching the fist at the first frame, then flies away to the right"; cận mặt gửi ảnh cận mặt riêng.
- (16/12 tối, ANH CHỐT) "cứ xài cả UNO đi, cắt khung ra đưa nó xử lý là được": cắt khung effect → GPT vẽ LẠI thành tranh 2D đen trắng + đỏ của mình (Chaos / Depressed, 16:9, không chữ, không người thật) → code cho chuyển động. Áp cho cả Đ1, Đ2, Đ3. Không dán clip gốc, không xoá tên tác giả rồi đăng.
