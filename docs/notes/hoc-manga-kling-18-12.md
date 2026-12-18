# Học video "manga → anime" (Astra + Kling 4.5) — anh gửi 18/12/2026

Link: https://www.youtube.com/shorts/GPpJTezxkYw (31s, kênh DennyinTech, quay điện thoại màn hình laptop).
Mô tả của họ: "cả trận bắt đầu từ 1 trang manga đen trắng. GPT 6.3 Astra (máy vẽ ảnh trên Higgsfield) + Kling 4.5 biến thành anime".
Câu lệnh đầy đủ họ giấu sau comment "Anime" → mình không có, phần dưới là Claude soi khung hình mà ra.

## Họ làm thế nào (soi từng khung)
1. **Mẫu đưa Kling = 1 DẢI MANGA 3 Ô** (đen trắng, nét mực dày, chấm tram, vạch tốc độ), xếp ngang, ô nghiêng chéo như trang truyện.
   Mỗi dải = 1 cảnh nhỏ 3 nhịp: vd ① cận mặt gào (chi tiết dày) → ② trung cảnh lao tới → ③ toàn cảnh xa con quái (đơn giản).
2. **Mỗi dải → 1 clip Kling 1,5–5s**, Kling đi lần lượt theo 3 ô như storyboard (cắt cảnh trong clip đúng thứ tự ô) rồi diễn tiếp hành động.
   31s ≈ 10 dải ghép lại. Có ô chỉ là hiệu ứng (vòng sóng xung kích trên mặt đất, nắm đấm khổng lồ) → khung "thở".
3. **Kling tự TÔ MÀU khi chuyển manga → anime**: màu phẳng, bóng 2 tông, trời gradient nhạt, sân đỏ, cỏ vàng. Nhân vật giữ đúng dáng / tóc / vũ khí của ô manga
   → muốn đúng màu nhân vật của mình thì mẫu manga phải CÓ SẴN MÀU nhân vật (anh 18/12: "manga như này, chỉ thêm màu cho chuẩn nhân vật").
4. **Xen khung CHI TIẾT với khung ĐƠN GIẢN** để không mỏi mắt:
   - chi tiết: cận mặt, nắm đấm / tay to sát máy, cú bổ rìu từ trên xuống có phối cảnh mạnh;
   - đơn giản: toàn cảnh xa nhân vật nhỏ xíu giữa sân + trời trống, khung nền ĐEN chỉ 1 tia sáng hồng, khung TRẮNG xoá chỉ còn mảnh vụn, cảnh sau trận yên ắng.
5. **1 bối cảnh + 1 bảng màu cả trận** (sân điền kinh đỏ, đồng cỏ vàng, trời hồng nhạt) + **1 màu nhấn hiệu ứng duy nhất (hồng sen)** xuyên suốt (vệt rìu, tia, vòng phép).
6. Nhịp: mở bằng cận mặt + vạch tốc độ (0,3s) → toàn cảnh cho biết ai ở đâu → lao vào → va chạm (khung trắng / đen + 1 màu nhấn) → cảnh hậu quả xa, lặng.

## FPS (anh 18/12 — luật của mình, video mẫu quay điện thoại nên KHÔNG đo được fps gốc)
Clip Kling ra mượt 24 khung/giây đều → mình TỰ đổi nhịp lúc dựng (ffmpeg, giữ tiếng gốc):
- **Combat căng** (va chạm, liên hoàn đòn, nổ): giữ đủ 24 hình/giây ("on 1s").
- **Di chuyển / cảnh thường** (đi, đứng, nói, máy lia chậm): 12 hình/giây ("on 2s", mỗi hình giữ 2 khung) hoặc 8 hình/giây ("on 3s").
- Cách làm: cắt clip theo đoạn → đoạn chậm `-vf "fps=12,fps=24"` (on 2s) / `fps=8,fps=24` (on 3s) → nối lại; KHÔNG đụng track tiếng.
- Ghi nhịp vào bảng storyboard: mỗi cảnh nhỏ 1 cột "nhịp" (1s / 2s / 3s).

## Áp vào luồng phim của mình (anh chốt 18/12: "nhịp như qua t bảo, 2–5s/cảnh, nạp 2 ảnh có đầy đủ nhân vật là được")
- KHÔNG bê cách dải 3 ô của họ. Giữ luồng cũ: mỗi cảnh nhỏ = 1 clip Kling **2–5s**, nạp **2 ảnh key (đầu + cuối) có ĐỦ nhân vật** của cảnh (`--start --end`).
- Học của họ 2 thứ: ① key vẽ **NÉT MANGA** (mực đen, chấm tram, vạch tốc độ; nền + vật đen trắng, CHỈ nhân vật + màu nhấn hiệu ứng tô đúng màu mẫu) → Kling chuyển sang anime màu;
  ② **xen cảnh chi tiết / cảnh đơn giản** + 1 bối cảnh, 1 màu nhấn cả trận. Cộng nhịp hình (mục FPS trên).
- Vẫn giữ: soát tay chân · anh duyệt ảnh trước khi chạy clip · báo giá từng clip.
