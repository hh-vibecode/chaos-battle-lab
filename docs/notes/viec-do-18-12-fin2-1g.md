# VIỆC DỞ 18/12 → phiên WINDOWS làm tiếp: Final 2 cảnh 1G (Gigachad chắn tia) — cách làm mới

Đọc trước: CLAUDE.md mục 🎬 đầu file · `docs/notes/cach-lam-phim-18-12.md` (cách làm + khuôn câu lệnh) · `docs/notes/goc-may.md` (bản đồ, trục máy).

## 0. QUY TRÌNH VỚI ANH (anh 18/12 — lặp tới hết cảnh rồi ghép)
1. Chuẩn bị 1 PHẦN: ảnh đầu (khung cuối CÓ NHÂN VẬT của phần trước nếu chuẩn, `kling.js --noi-tu <clip> --noi-tai <giây>`; cảnh / dạng mới thì GPT vẽ khung đầu) + câu lệnh TẢ THẬT CHI TIẾT (khuôn trong cach-lam-phim-18-12.md).
2. PUSH LÊN LAB (Studio, cảnh f2-1g: `studio.js dua` ảnh đầu + `kehoach` 1 dòng: ảnh đầu, câu lệnh Việt + Anh, giá) → BÁO ANH, ANH DUYỆT.
3. Anh duyệt → LÀM VIDEO (Kling 4.5, 10s, CHỈ ảnh đầu, nháp 480p ~$0.49) → soát khung → Desktop + Lab → BÁO ANH, ANH DUYỆT.
4. Anh OK → làm phần tiếp (quay lại bước 1). Hết cảnh → GHÉP full (`tools/anime2d/fin2_1fg/ghep.py`) → Desktop + Lab → xoá clip lẻ trên Desktop.
⛔ Không tự chạy clip khi anh chưa duyệt phần đó. Clip tốn tiền phải được anh gật.

## 1. Đã làm (Mac 18/12)
- 1F: 4 clip đoạn ngắn kiểu cũ (key đầu + cuối) — vẫn trên Lab cảnh f2-1f, anh chưa nói gì thêm.
- 1G: anh KHÔNG duyệt bộ đoạn ngắn kiểu cũ → đã clear. Làm lại theo cách mới:
  - **Phần 1 (1G-c1) ANH OK** ("ok hơn"): ảnh đầu = key n10 (sau lưng Chill bị xích, Gigachad trượt vào) → 10s: trượt vào, bốt đạp nứt đường, cận bốt, cận mắt, cắn nắm tay, sét vàng giáng từ trên cao. Câu lệnh mẫu: `tools/anime2d/fin2_1fg/mau-cau-1g-c1.txt`. Lỗi còn: cận mặt (giây 5–7) mặt Gigachad bị trôi.
  - Clip thử "đỡ tia 8s" (ảnh đầu n34, chỉ ảnh đầu) — sống động, dùng tham khảo cho phần cuối.
  - **Phần 2 (biến thân xương → cơ) ĐÃ GỬI fal nhưng anh bảo DỪNG giữa chừng, CHƯA lấy về, CHƯA duyệt**: ảnh đầu n18 (tay xương vươn khỏi cột khói), câu lệnh `out/fin2-1fg/c1g/c2.txt` (R2: `fin2-1fg/c1g/c2.txt`). Đã trả tiền $0.49 — lấy về KHÔNG mất thêm:
    thêm dòng này vào `out/kling-log.json` của Windows (mảng JSON) rồi `node tools/x/kling.js --resume 01a287cb-7de8-7d61-8660-16e1b170bf13 --out out/fin2-1fg/c1g/c2.mp4`:
    `{"request_id":"01a287cb-7de8-7d61-8660-16e1b170bf13","ngay":"2026-12-18 13:16","model":"kling/v4.5-preview/image-to-video","res":"480p","dur":10,"usd":0.49,"trang_thai":"đang chạy","out":"out/fin2-1fg/c1g/c2.mp4","status_url":"https://queue.fal.run/kling/v4.5-preview/requests/01a287cb-7de8-7d61-8660-16e1b170bf13/status","response_url":"https://queue.fal.run/kling/v4.5-preview/requests/01a287cb-7de8-7d61-8660-16e1b170bf13"}`
    Lấy về → đưa Lab cho anh duyệt như bước 3 (anh chưa thấy ảnh đầu / câu lệnh phần này trên Lab → đưa cả lên).

## 2. Phần còn lại của 1G (đề xuất, mỗi phần 10s, chờ anh duyệt từng phần)
- Phần 2: xương → cơ (đã gửi, xem trên).
- Phần 3: cơ → phủ da xám thành Gigachad dạng to khổng lồ + lia cho thấy tầm vóc (nhà tới mắt cá, mây ngang ngực, Chill bé xíu giữa hai chân). Ảnh đầu = khung cuối phần 2 nếu thấy rõ người cơ; dạng to = mẫu `mau/giga_to.png` (tả kỹ trong CHARACTERS).
- Phần 4: đỡ tia — ảnh đầu n34 (sửa từ khung Titan anh duyệt 17/12, Gigachad da xám, tia chưa chạm) → tia đập tay, xẻ đôi, góc ngước, dang tay, ÁNH SÁNG NUỐT TRỌN NGƯỜI Gigachad rồi mới hết cảnh (anh dặn). Clip thử 8s đã gần đúng; ghi rõ màu tia "pale lavender, never pink" + Gigachad luôn quay LƯNG về máy.
- Bản đồ: Friend ở BẮC cuối đại lộ → tia đi về NAM → Gigachad đứng giữa → Chill (bị xích) ở NAM. Cảnh ngang: bắc = trái màn hình.

## 3. Nguyên liệu — trên R2 (Mac `out/` không sang Windows)
R2 bucket kho-vfx, thư mục `fin2-1fg/` (85 file, 177 MB): `mau/*.png` (6 mẫu manga: chill_xich, giga, giga_to, friend, giga_xuong, giga_co) · `key2/n01…n36.png` (key màu; n33 = khung Titan anh duyệt đã thay Gigachad, n34 tia chưa chạm, n35 dang tay, n36 trắng xoá) · `clip/*.mp4` (1F-1…1F-4, 1G cũ, `1e-goc.mp4` = clip 1E anh duyệt) · `c1g/c1.mp4` + `c1.txt` + `c2.txt` · `thu2/do-tia-8s.mp4` + `cau.txt` · `cau/*.txt` · `kh_*.json` · `ref_tach_duyet.jpg` (khung Titan anh duyệt 17/12).
Tải về Windows (bash): `mkdir -p out/fin2-1fg && for k in $(node tools/x/r2.js ls fin2-1fg/ | awk '{print $2}'); do mkdir -p "out/$(dirname $k)"; curl -s -o "out/$k" "$(node tools/x/r2.js url $k | tail -1)"; done`
Công cụ: `tools/anime2d/fin2_1fg/` (ve2.py vẽ key · kehoach.py · chay-clip.py · ghep.py · day-key.sh) — đường dẫn tự theo repo, chạy được Mac + Windows. Khoá fal Windows `D:\tools\fal-key.txt`. Real-ESRGAN Windows: `D:/tools/realesrgan/realesrgan-ncnn-vulkan.exe` (chưa có thì `--noi-tu` chỉ phóng thường).

## 4. Tiền
Tháng 12 đã tiêu ~$5.54 / $20 (sổ Mac). Mỗi phần 10s nháp 480p ≈ $0.49.
