# CÁCH LÀM PHIM AI — CHỐT 18/12 (anh: cảnh 1G-c1 "ok hơn đó, note lại hết cách làm")

Thay cách 17/12 (chia đoạn 2–3s, khoá ảnh đầu + ảnh cuối): anh chê "trông chán đời, bị giới hạn, phải nắn từ khung đầu sang khung cuối" → đã clear hết 1G.
Mẫu đạt: `tools/anime2d/fin2_1fg/mau-cau-1g-c1.txt` (câu lệnh) + ảnh đầu `tools/anime2d/fin2_1fg` (key n10) → clip 1G-c1 10s.

## 1. Nguyên tắc
1. **Mỗi lần tạo Kling 4.5 dài 8–10s, CHỈ nạp ẢNH ĐẦU, KHÔNG ảnh cuối** → Kling tự diễn: tự cắt cảnh, đẩy máy, impact frame, hiệu ứng. Đây là chỗ khác biệt lớn nhất.
2. **Câu lệnh TẢ THẬT CHI TIẾT** (anh: "phải bảo GPT mô tả thật chi tiết mới chuẩn được"): danh sách cảnh có MỐC GIÂY, mỗi cảnh ghi đủ cỡ cảnh + góc máy + chuyển động máy + hành động + hiệu ứng + ánh sáng, "hard cut" giữa các cảnh.
3. **Bắt đầu từ khung đầu, nối bằng khung cuối:** lần tạo sau lấy KHUNG CUỐI clip trước làm ảnh đầu (`tools/x/kling.js --noi-tu <clip trước>`: tự chọn khung nét + phóng Real-ESRGAN) — NẾU khung đó chuẩn. Không chuẩn (mờ, sai mặt, nhân vật mới chưa có) → vẽ khung đầu mới bằng GPT.
4. **Ảnh đầu phải có ĐỦ nhân vật / dạng nhân vật xuất hiện trong lần tạo đó.** Nhân vật mới hoặc DẠNG MỚI (biến thân xương → cơ → da) = lần tạo mới với ảnh đầu có sẵn dạng đó — không thì Kling tự bịa (lỗi 1G 17/12).
5. **LÀM TỪNG CÁI MỘT:** tạo 1 lần → soát khung → Desktop + Lab → BÁO ANH, anh OK mới làm lần sau (anh 18/12 "làm từng cái 1, t ok m được làm tiếp").
6. Xong cả cảnh → ghép full (`tools/anime2d/fin2_1fg/ghep.py`) → Desktop + Lab → xoá clip lẻ trên Desktop.

## 1b. Anh nói thêm 18/12 (làm theo đúng thế)
- "Các cảnh xử lý TỪNG PHẦN thôi" — mỗi lần tạo 1 phần, không dồn.
- "Xong cái nào t OK lại lấy KHUNG CUỐI CÓ NHÂN VẬT làm tiếp" — khung cuối hay là trắng xoá / khói → chọn khung gần cuối CÒN THẤY nhân vật: `kling.js --noi-tu <clip> --noi-tai <giây>` (lấy khung nét nhất quanh giây đó, in giây cắt clip trước để ghép khớp).
- "Hoặc là cảnh mới thì lấy khung đầu tự vẽ ra" — sang cảnh mới / góc mới / dạng mới → vẽ khung đầu bằng GPT.

## 2. Khuôn câu lệnh (tiếng Anh gửi Kling; KHÔNG tên nhân vật / phim nổi tiếng — fal chặn)
```
@image_1 is the first frame. One continuous anime action sequence of <N> seconds with hard cuts, <tense / powerful…>, the camera always moving.
SCREEN DIRECTION: <bản đồ: ai ở đâu, tia / di chuyển đi hướng nào; ánh sáng đến từ đâu trong MỌI cảnh>.

0.0–2.0s: exactly the camera of @image_1 — <tả lại khung đầu>. <hành động 1>, <kết thúc thế nào>.
2.0–3.5s: hard cut, <cỡ cảnh + góc>: <hành động>, <hiệu ứng>, <ánh sáng>.
…  (mỗi cảnh 1–2s, cộng đủ N giây; cú lớn có "one inverted black-and-white impact frame", "shockwave ring", "camera shake")

CHARACTERS (copy exactly from @image_1, never redesign them):
- <nhân vật A: hình dáng, màu, quần áo, đặc điểm; trạng thái suốt cảnh (vd bị xích)>
- <nhân vật B …>
Only these characters. <ai ở xa / không xuất hiện>
THE BEAM / EFFECT: <màu, hình> Never pink, never blue.
LOOK: 2D hand-drawn Japanese TV action anime, bold black ink outlines, flat cel shading with hard two-tone shadows, big solid black masses, effects drawn as flat graphic shapes with ink outlines, smear frames and speed lines on fast moves, impact frames, normal real-time speed. Palette: <bảng màu phim>. No 3D render, no photoreal texture, no text.
```

## 3. Bài học từ 1G-c1 (18/12)
- Kling làm đúng thứ tự 6 cảnh trong 10s, máy động, có cắt cảnh → anh khen "ok hơn".
- ⚠️ CẬN MẶT mà ảnh đầu là toàn cảnh → MẶT TRÔI (Gigachad thành người khác, già, cười). Cảnh cận mặt quan trọng → cho vào lần tạo có ẢNH ĐẦU là cận mặt đúng mẫu, hoặc để cận mặt ở đầu lần tạo.
- Tả hướng tia / ánh sáng trong câu SCREEN DIRECTION giữ được logic góc qua các cú cắt.
- Clip thử đỡ tia 8s (ảnh đầu = khung tia chưa chạm): Kling tự thêm cận bàn tay + vòng xung kích + góc ngước — sống động hơn hẳn cách khoá 2 ảnh; màu tia hơi ngả hồng → ghi rõ màu trong khối THE BEAM.

## 4. Ảnh đầu (GPT, `tools/x/gpt-image.sh`)
- Nét manga TÔ MÀU ĐỦ theo bảng màu phim (key đen trắng làm clip ngả đen trắng — thử 1F-1).
- Bản đồ + góc máy: `docs/notes/goc-may.md`. Mỗi ảnh ghi "ONLY these characters appear… Nobody else".
- Khung anh đã duyệt → SỬA TRỰC TIẾP trên ảnh đó, chỉ thay đúng chỗ cần ("EDIT image 1, keep EVERYTHING the same, change ONLY …").
- Cắn tay có máu → GPT chặn (tự làm hại) → "sets his teeth against his fist, no blood".

## 5. Tiền (fal, nháp 480p $0.049/s)
10s ≈ $0.49 / lần. Báo giá trong tin nhắn trước mỗi lần; clip tốn tiền phải được anh gật (memory feedback-clip-ai-hoi-rieng).
