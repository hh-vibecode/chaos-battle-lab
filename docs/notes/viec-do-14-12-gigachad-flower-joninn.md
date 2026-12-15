# VIỆC DỞ 14/12 — Gigachad Titan (xong, còn cân dame) · Flower Cat + Flowery · Joninn Cheems kiểu Yasuo

Phiên Windows 14/12 làm. Máy nào làm tiếp cũng đọc file này trước. Xong phần nào thì đánh dấu ĐÃ LÀM ở đây, xong hết thì xoá dòng trỏ tới file này trong CLAUDE.md.

## Lời anh giao gốc (14/12, nguyên văn)
> - thêm flowery và tiếng hô janora xuất hiện cùng flower cat, cho flowery xuất hiện và đá vào bông hoa hô janora khi bông hoa ở gần flower cat, đá như đá banh để hoa văng nhanh hơn và hướng về phía flower cat. Hoạt cảnh skill cũng cần thay lại, cho lẹ hơn, trông uy lực và flowery hơn, thay vì như hiện tại hơi giống jojo, sound cũng cần sửa lại.
> - jonin cheems thay đổi hình dạng, nó sẽ có skill như yasuo. Hiện vệt kiếm xong q 1 đường kiếm thẳng. Mỗi lần xài 2 q kiếm sẽ phát sáng, lần q tiếp theo thay bằng lốc cuốn và xoáy, và rơi meme địch xuống, choáng 1s. Mỗi 7s, có thể kẻ 1 đường kiếm tạo thành tường gió, chặn toàn bộ tia đạn bắn tới. Lồng sound hasagi khi bắn lốc. Vẫn xài chiêu cuối kết liễu, thay mốc thành nhỏ hơn 150, làm nhanh hơn, ngay khi địch còn 150 máu hoặc ít hơn thì lướt qua sau lưng địch, nói nhanh omae wa mou shindeiru, xong cut đôi cả meme địch lẫn phần sàn nó đứng.
> - gigachad h k to lên nữa mà khi nhận 20 đòn tấn công nó mới có khung sét đánh xuống và nó hoá to, bốc khói như anime aot. … (đã làm, xem mục 1)

## 1. Gigachad Titan — ĐÃ LÀM (Ver 1023, `js/gigatitan.js`)
- Hoá Titan khi ăn đủ 20 đòn HOẶC còn ≤50% máu (cái nào tới trước, CHỈ 1 LẦN — cờ `_gtDone`, anh dặn "tránh nổ biến thân 2 lần").
- Biến hình 2s (anh: mọc như mẫu Eren hoá titan): xương → gân → thịt → da mọc LẦN LƯỢT, mỗi lớp mọc TỪNG ĐOẠN từ lõi thân toả ra (`GT_SEG`, `GT_PH`), thớ thịt đỏ bắn ra + tàn lửa cam, hơi nước, gầm + nhạc AOT.
- Đòn đánh: GIỮ NGUYÊN form ảnh gốc (anh chê tay cắt rời gắn khớp → đã bỏ). 2 khung GPT vẽ giữ thân, chỉ đổi tay: `GT_RAISE` (chụm tay qua đầu) → `GT_SLAM` (gập người dộng nắm tay xuống), cả người nghiêng chéo về phía địch (kiểu Titan Cat). Anh duyệt: "nện thế là ok rồi".
- Dame cú nện 300 (× buff +2%/đòn), ~0.6s/cú, tầm |dx| ≤ 0.5H, chỉ nện địch dưới chân.
- ⏸️ CHỜ ANH CHỐT: thử 2 trận tự nhiên Gigachad thắng cả Pop Cat (18.15s, lật kèo) lẫn Huh Cat (14.38s). Anh từng nói "đánh với Huh thua là đúng" → hỏi anh có hạ dame (300 → ~200) để thua Huh Cat không. Anh chưa trả lời.
- Ảnh duyệt `out/review/gigachad-titan/` (chỉ trên PC, tự xoá 15/12 chiều).

## 2. Flower Cat + Flowery — CHƯA LÀM
- ❓ PHẢI HỎI ANH TRƯỚC: "Flowery" là nhân vật nào (ảnh / mô tả)? Chưa có ảnh. Đoán: Flowey (Undertale)? — KHÔNG tự đoán, hỏi anh.
- "janora" = rất có thể là tiếng đã có `assets/audio/flower_jarona.mp3` (Deltarune), đang phát ở js/game.js khi hoa sắp chạm Flower Cat (tìm `flower_jarona`). Hỏi anh xác nhận luôn.
- Cần làm: Flowery xuất hiện cùng Flower Cat; khi bông hoa bay GẦN Flower Cat thì Flowery chạy ra ĐÁ bông hoa như đá banh, hô "janora", hoa văng NHANH hơn, bay về phía Flower Cat (vòng lặp vật lý hoa: tìm `flower_jarona` trong js/game.js).
- Làm lại hoạt cảnh skill Transcendence (`_flowerStartTranscend` / `_flowerSeqTick` trong js/game.js): NHANH hơn, uy lực + "flowery" hơn, BỎ chất giống JoJo hiện tại; thay sound (skill `tim-sound`, không mượn tiếng signature meme khác).

## 3. Joninn Cheems (`samuraicheems`) kiểu Yasuo — CHƯA LÀM
- Hình mới: Cheems samurai đội nón rơm, áo choàng, cầm katana — ảnh mẫu anh gửi: `docs/notes/img/joninn-yasuo-ref.jpg`. Vẽ lại lên phông xanh bằng skill `ve-anh-gpt` (giữ đúng mặt Cheems), tách nền `gkey.js`, cho anh duyệt.
- Q: hiện vệt kiếm rồi đâm 1 đường kiếm THẲNG. Sau 2 lần Q → kiếm PHÁT SÁNG, lần Q thứ 3 = LỐC xoáy cuốn địch lên rồi rơi xuống, choáng 1s (hard CC → thêm vào `_hardCC()`, chụp 2 khung soát đứng yên), lồng tiếng "HASAGI" lúc bắn lốc (tìm trên myinstants, skill `tim-sound`).
- Mỗi 7s: kẻ 1 đường kiếm tạo TƯỜNG GIÓ chặn TOÀN BỘ tia / đạn bay tới (xem hệ đạn chung — skill `them-meme` mục hệ đạn / Catvader phản đạn để biết mảng đạn nào phải chặn).
- Chiêu cuối kết liễu giữ, mốc ≤150 máu (cũ cao hơn), làm NHANH: địch còn ≤150 máu → lướt ra SAU LƯNG địch, nói nhanh "omae wa mou shindeiru" (đã có `sm_omae.mp3`), rồi CẮT ĐÔI cả meme địch lẫn mảng SÀN nó đứng (sàn xẻ = đăng ký lỗ `_floorHoleFns`, mẫu `_wzFloorHoles` js/wizardcat.js — KHÔNG tô nền giả).
- Code hiện tại: CHAR_DEFS `samuraicheems` (tên "Joninn Cheems", bộ hơi thở nước + kết liễu). Đổi skill → cập nhật mô tả, `CD_OF`, câu Beluga `BL_VS`, info / blurb (skill `them-meme`).

## Thứ tự đề xuất
1. Hỏi anh: Flowery là ai + có hạ dame Gigachad không.
2. Joninn Cheems (đủ dữ liệu, làm được ngay).
3. Flower Cat + Flowery (sau khi anh trả lời).
