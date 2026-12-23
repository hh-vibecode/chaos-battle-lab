# Hoạt cảnh nhân vật = GPT vẽ TỪNG KHUNG, 24 hình / giây (anh chốt 23/12/2026)

Anh: "làm png thôi, nhiều khung ra là được, mỗi chuỗi động tác ít nhất 20 frame" · "24fps là đẹp" · "đưa khuôn nó lại lỗi, thà để nó tự vẽ, prompt với đưa ảnh mẫu nhân vật thôi".
Mẫu đã chạy: Unchill Guy dạng CHAOS (`js/unchillguy-chaos.js`, 6 tấm `UC_Q_*`). Đã thử và LOẠI: ghép khớp từ mảnh cắt ("lộn xộn"), model 3D dựng bằng code (trông như đồ nhựa), đưa khung 3D cho GPT vẽ đè (đặt sai quần áo).

## Cách làm
1. **Ảnh mẫu = 1 HÌNH ĐỨNG duy nhất** của nhân vật (Chaos: `docs/notes/img/chaos-mau.webp`). Đưa cả tấm nhiều dáng làm mẫu → dáng đó lây sang chuỗi khác (24 khung hú làm mẫu thì chạy cũng ngửa cổ hú).
2. **Câu lệnh 1 tấm = 24 khung, lưới 6 cột x 4 hàng**, `tools/x/gpt-image.sh "…" ra.png --ref mau --size 1536x1024 --green` (~1 phút, miễn phí, chạy song song được):
   - "Professional hand-drawn 2D game animation SPRITE SHEET: exactly 24 consecutive frames in a perfectly even grid of 6 columns and 4 rows, played at 24 frames per second"
   - Tả động tác theo CỤM KHUNG (Frames 1-3 lấy đà… 4-6 quật… 7-9 theo đà… 21-24 về thế đầu): chân nào đạp, hông rồi vai xoay, tay nào ở đâu, đầu nhìn đâu.
   - "Both feet stay planted in the same spot" (trừ chạy) · "Side view facing RIGHT, same scale, same ground line in every row, nothing crosses into another cell" · "No ground line, no shadow, no text, no motion lines, no effects".
   - Tả lại nhân vật bằng chữ (mõm, mắt, quần, giày, vuốt) + "The reference images are ONLY for the design, not for the pose".
3. **Chạy / động tác tay chân đổi liên tục → tách 2 tấm 12 khung (4x3), mỗi tấm 1 sải**, tả tay gần / tay xa / 2 chân ở khung 1, 3, 6, 9, 12. Gộp 24 khung vào 1 tấm thì tay đứng im. Ghép 2 tấm phải lấy theo TỪNG CON (khối liền), cắt theo ô là xén mất ngón tay.
4. **Cắt vào game:** `tools/x/khung-tu-tam.py` (phóng nét, bỏ xanh, lấp răng dính xanh, ghim bàn chân, sàn bằng nhau, viền màu, in dãy ĐỈNH ĐẦU, `--xem` ra clip 24 hình / giây). `--k` giống nhau cho mọi chuỗi để thân cùng cỡ; tấm khác lưới thì đo chiều dài giày rồi chỉnh (`chay` .863, còn lại .84).
   Nhân vật CÓ MÀU → thêm `--mau`; tấm biến hình nửa đầu không viền đỏ → `--vien-tu 13`.
5. **Nhìn đủ 24 khung trên nền tím sân** trước khi nối: đếm tay chân, đầu quay đúng hướng, mảnh rời, cỡ thân.

## Nối vào game (mẫu `js/unchillguy-chaos.js`)
- Khung chạy theo đồng hồ game (`fpt = 24 / _egTps()`), khung CHẠM khớp đúng nhịp trúng đòn (`UQ_HIT`), không đổi dame / nhịp / đường đi.
- Đổi chuỗi: mọi chuỗi đứng yên canh cùng điểm giữa 2 giày (`--giay`) → không giật ngang.
- Thanh máu + sao choáng theo dãy đỉnh đầu, đo từ GIỮA khung. Khống chế cứng = giữ nguyên khung.
- Ảnh nạp lúc nhân vật vào trận (6 tấm ~4 MB), không bắt mọi trận phải tải.

## Hiệu ứng thì KHÔNG vẽ — phải là VFX thật (anh 23/12)
Đã thử 2 lần và bị chê: GPT vẽ hiệu ứng từng khung ("hơi nặng, bớt AI đi"), nét mực code ("m cứ làm kiểu bị vẽ anime, trong khi t cần vfx chuẩn").
Đúng ý anh: shader tác động lên KHUNG HÌNH THẬT. Hú = sóng âm bóp méo sàn, viền sân, địch + mọi thứ rung. Xem `UQ_FS` trong `js/unchillguy-chaos.js`, gọi qua `VfxGL.shader(...)`.
- Nhân vật = khung GPT vẽ. Hiệu ứng = shader / hạt / méo không gian. Không gai mực, không tia nhọn kiểu manga, không viền đen quanh hiệu ứng.
- Cảnh biến hình (vẽ lộ nét AI nhất) → phủ khói / bóng đen đúng đoạn đổi hình, chỉ để lộ dáng (mẫu `UQ_FS.KEN`).
- Sóng méo phải chừa thanh máu, chữ dưới sân, thân con ra chiêu (`hop()` trong shader).
