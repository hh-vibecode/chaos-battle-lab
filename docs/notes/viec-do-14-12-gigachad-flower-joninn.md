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

## 3. Joninn Cheems (`samuraicheems`) kiểu Yasuo — ĐÃ LÀM (15/12, PC, `js/joninn.js`)
- Hình: ảnh gốc + áo choàng xanh đậm (GPT sửa đúng 1 chỗ, giữ khung 640×609), bản rút kiếm `SM_NOHILT` cũng có áo choàng. Ảnh kết liễu `rageAvatarUrl` giữ nguyên (không dùng nữa).
- Q = đâm thẳng 60 dmg (tiếng `jy_q`, cắt từ YouTube "Q de Yasuo"). Đủ 2 Q → kiếm quấn gió sáng + 2 hình thoi dưới chân. Q3 = lốc bay thẳng 90 dmg, "Hasagi" + `jy_tornado`, cuốn địch tung lên rồi rơi, choáng 1s (`_jyAir` trong `_hardCC`, thanh máu bay theo).
- Tường gió mỗi 7s (`CD_OF` = `_jy.ww`): dựng khi có đạn địch bay tới, chặn đạn mảng `projectiles` + `CV_SYS`. ⚠️ CHƯA chặn tia laser / beam (không phải vật bay) — báo anh nếu muốn.
- Kết liễu địch ≤150 máu: lướt XUYÊN qua ra sau lưng (sát tường thì xoay hướng tìm chỗ đáp), "omae wa mou shindeiru" nói nhanh 1.5× (`jy_omae_fast`), quay lưng, tra kiếm → (anh 15/12 "cắt chuẩn theo nhát chém lướt qua") địch bị xẻ đôi theo ĐÚNG đường lướt (lướt lên = xẻ dọc, lướt ngang = nửa trên trượt khỏi đường cắt, lướt chéo = xẻ chéo), 2 nửa tách ra rồi ~1s sau TAN BIẾN; sàn xẻ 1 khe theo đúng đường đó suốt từ mép sân này sang mép kia (lỗ thật `_floorHoleFns`, lộ nền canvas).
- (anh 15/12 chiều, sửa thêm) Kết liễu CHỈ khi đủ 2 điều kiện: địch ≤150 máu + phía SAU địch (theo hướng Joninn → địch) còn chỗ trống → đóng băng địch, lướt XUYÊN QUA người nó (ở dưới thì lướt lên, bên phải thì lướt sang trái…), lệch tối đa 0.25 rad; không có chỗ thì đánh tiếp (`_jyExecPath`).
- Q: thân NGHIÊNG về phía địch + mũi kiếm chĩa ĐÚNG hướng địch (`_jyLeanRot`, `_jySwordLocal`); trúng Q = đòn gần → địch VĂNG LÙI theo dame đúng hướng mũi kiếm (`_jyKnock`, cùng hằng số `_hitReact`). Lốc = khống chế → KHÔNG lùi (anh: "cái k lùi chỉ áp dụng cho cc").
- VFX nâng cấp kiểu LoL: Q = mũi giáo gió lõi trắng viền xanh + 4 vệt gió + sao loé ở mũi · lốc = phễu gió trong mờ, dải gió xoắn xoay (trước sáng / sau mờ), chân cuốn bụi · tường gió cong phồng về phía đạn, mọc từ giữa ra, dải gió chảy lên, đỉnh gợn, tan dần.
- Bị lốc: vọt lên → LƠ LỬNG XOAY ~2.5 vòng → rơi phịch (64 nhịp) rồi choáng 1s; ảnh vẫn 1 khung, chỉ xoay cả ảnh.
- Bỏ gạt đạn ngẫu nhiên cũ (`_smRoll` trả false). Thử: thắng Pop Cat 2/4. Video thử `out/review/joninn/Joninn vs Pop Cat test.mp4` (PC).

## Còn lại
1. Hỏi anh: Flowery là ai + có hạ dame Gigachad không.
2. Flower Cat + Flowery (sau khi anh trả lời).
