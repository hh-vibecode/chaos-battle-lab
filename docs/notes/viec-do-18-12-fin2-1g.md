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

## 5. (18/12 tối, Windows) 1G LÀM LẠI THEO KHUNG 4 KHỐI — đã lên Lab f2-1g, CHỜ ANH SOÁT câu lệnh tiếng Việt
Luật mới anh dặn: ảnh nạp vào thể hiện rõ style + nhân vật cần bám · mỗi lần tạo tối đa 2 nhân vật. Câu lệnh sinh bằng `tools/anime2d/fin2_1fg/kehoach_1g_v2.py`
(ra `out/fin2-1fg/c1g/v2/C*.vi.txt` + `.en.txt` + `kh_f2-1g_v2.json`, đẩy Lab bằng `studio.js kehoach f2-1g`). 5 phần × 10s × $0.49:
- C1 chắn + cắn tay + sét (người cơ bắp + chó) — clip cũ anh đã OK; câu lệnh mới chỉ dùng nếu làm lại để sửa mặt trôi → khi đó phải vẽ ảnh đầu mới (n10 không thấy mặt Gigachad).
- C2 bộ xương → mọc cơ (1 nhân vật) — ảnh đầu n20 (thay n18 chỉ thấy tay). Đạt.
- C3 cơ → phủ da, thành người khổng lồ (1 nhân vật) — ảnh đầu n21, hoặc khung cuối C2 nếu chuẩn. Đạt.
- C4 tầm vóc: chó giữa hai chân, đưa tay chắn (người khổng lồ + chó) — ảnh đầu n23 CÒN Friend to ở cuối đường → GPT sửa bỏ Friend trước khi chạy.
- C5 đỡ tia, xẻ đôi, ánh sáng nuốt trọn (1 nhân vật + tia) — ảnh đầu n34. Đạt.
Clip phần 2 cũ trên fal (mục 1) vẫn lấy về được miễn phí để so.

**Bản 2 (anh 18/12 tối):** GỘP C2 + C3 thành 1 phần BIẾN THÂN 15s ($0.73, ảnh đầu n20, 8 nhịp: xương đứng dậy → bóp mái nhà → sợi đỏ ở sọ → cơ bò lên → người cơ → da tràn → mặt → người khổng lồ đứng thẳng) — anh chốt 15s hay 10s. Còn 4 phần: C1 (cũ, OK) · C2 biến thân · C3 tầm vóc (n23 cần bỏ Friend) · C4 đỡ tia. Câu lệnh nén phần chung, nhịp chi tiết hơn (anh chê sơ sài). Mới tạo 3 phần ≈ $1.71.

**Bản 3 (anh 18/12 tối):** C2 viết lại kiểu biến thân titan theo GIF anh gửi (người nhỏ → xương bung ra cùng hơi nước → cơ → da). ẢNH ĐẦU C2 CẦN VẼ MỚI: người cơ bắp cỡ người thật rõ mặt, đứng giữa đại lộ trong cột sét vàng (Lab tạm gắn n20).
**1F làm lại:** Lab f2-1f chỉ giữ clip 1F-1, còn lại đã clear (key / clip cũ vẫn ở R2 `fin2-1fg/`). Phần bắn tia = 1 clip 1F-2 10s ($0.49): ảnh đầu = khung cuối 1F-1 (2.99s), ảnh cuối = Chill nhìn sang trái về phía ánh tia, không vẽ tia (GPT 2 lượt, `out/fin2-1fg/1f-moi/cuoi-l2.png`; tai thứ 2 còn khuất). Câu lệnh `tools/anime2d/fin2_1fg/kehoach_1f_v2.py`. Lệnh chạy khi anh gật:
`kling.js --noi-tu out/fin2-1fg/clip/1F-1-lab.mp4 --end out/fin2-1fg/1f-moi/cuoi-l2.png --prompt-file out/fin2-1fg/1f-moi/1F.en.txt --dur 10 --out out/fin2-1fg/1f-moi/1F-2.mp4 --go`. Windows chưa có Real-ESRGAN → khung đầu chỉ phóng thường.
**1F-2 bản 2 (anh gật 18/12 tối):** đang chạy với câu lệnh dựng lại từ thẻ tia (bắn ngay giây 0, tia nhanh) + ảnh cuối CẬN MẶT cinematic `out/fin2-1fg/1f-moi/cuoi-cine-l2.png` (thay `cuoi-l2.png` phẳng đã loại) → ra `out/fin2-1fg/1f-moi/1F-2b.mp4`. Bản 1 (`1F-2.mp4`) giữ để so. ĐÃ RA ($0.49, tháng $2.40/$20) → ✅ ANH DUYỆT 18/12 ("xuất sắc", "đấy chính là cái t muốn", "phần bắn tia xong r nhé"). PHẦN BẮN TIA 1F XONG = 1F-1 + 1F-2 bản 2 (lúc ghép cân nhắc cắt ~1s đầu + khung trống 2.5s). Mẫu đạt: note cach-lam-phim mục 3c, thẻ kho ban-3. TIẾP THEO: 1G (ảnh đầu cinematic C2 biến thân, C3 tầm vóc thay n23) theo đúng cách 3c.

## 6. (18/12 tối) 1G BẢN 3 — làm Y NHƯ 1F-2 bản 2 (note cach-lam-phim mục 3c). Anh: "xử lý mấy cái sau theo cái t vừa khen, dựng xong t duyệt", "bỏ C3, C2 sang C4 luôn", "c2 c4 ảnh ok rồi", "c2 mô tả chuẩn biến thân là được"
Câu lệnh: `tools/anime2d/fin2_1fg/kehoach_1g_v3.py` → `out/fin2-1fg/c1g/v3/C2|C4.en/.vi.txt` + `kh_f2-1g_v3.json` (đã lên Lab f2-1g). Còn 3 phần: C1 (xong) · C2 biến thân · C4 đỡ tia. Mỗi phần 10s nháp 480p $0.49 → $0.98.
- **C2 biến thân titan** (anh: "c2 cho ảnh đầu và mô tả thôi, còn lại cho Kling tự xử lý") — CHỈ ảnh đầu = khung cuối clip C1, KHÔNG ảnh cuối (ảnh cuối GPT 3 lượt đều sai tỉ lệ / góc → bỏ):
  `kling.js --noi-tu out/fin2-1fg/c1g/c1.mp4 --prompt-file out/fin2-1fg/c1g/v3/C2.en.txt --dur 10 --out out/fin2-1fg/1g-moi/C2.mp4 --go`
- **C4 đỡ tia** — ảnh đầu = khung cuối clip C2 (chạy SAU C2), giữa clip qua khung n34 anh duyệt (đẩy tay), ảnh cuối = n33 (anh: "c4 lấy ảnh đỡ tách đôi làm cuối"):
  `kling.js --noi-tu out/fin2-1fg/1g-moi/C2.mp4 --end out/fin2-1fg/key2/n33.png --prompt-file out/fin2-1fg/c1g/v3/C4.en.txt --dur 10 --out out/fin2-1fg/1g-moi/C4.mp4 --go`
- Đã loại: ảnh cuối C4 GPT tự vẽ (anh: "chán, có khung chắn sẵn rồi") → luôn dùng khung chắn anh đã duyệt. C3 tầm vóc bỏ. Ảnh cuối C2 bỏ.
- ✅ ĐÃ CHẠY 18/12 tối (tháng $3.38/$20): `out/fin2-1fg/1g-moi/C2.mp4` (biến thân, đẹp; mặt giây 7–8 hơi lệch mẫu) + `C4.mp4` (đỡ tia, kết n33; lỗi: tia tới là quả cầu đỏ, loé sáng ôm người chưa đủ, tay cận mảnh). Cả 2 trên Lab f2-1g + Desktop. CHỜ ANH DUYỆT → ghép 1G = C1 + C2 + C4.
- C4 ANH DUYỆT 18/12 ("ok rồi"). Anh thêm **C5** (khép cảnh 1G, sau đó sang cảnh hoá Chaos): từ khung tia xẻ đôi → cận tay cháy tróc da → cơ → xương → tro, tan dần → tia chạm ngực, nổ loé sáng → vòm sáng quét thành phố → khói cuộn qua chú chó → khói tan, chỉ còn hố trống, người khổng lồ biến mất, giữ khung lặng. Ảnh đầu = khung cuối C4, KHÔNG ảnh cuối. Câu lệnh trong `kehoach_1g_v3.py` (đã lên Lab). Chờ anh gật để chạy ($0.49):
  `kling.js --noi-tu out/fin2-1fg/1g-moi/C4.mp4 --prompt-file out/fin2-1fg/c1g/v3/C5.en.txt --dur 10 --out out/fin2-1fg/1g-moi/C5.mp4 --go`
  ✅ C5 ĐÃ CHẠY (tháng $3.87/$20), ghép 1G 40s (`tools/anime2d/fin2_1fg/ghep_1g.sh`) → Desktop + Lab; CHỜ ANH DUYỆT rồi đánh dấu 1G xong + xoá clip lẻ 1G trên Desktop. Lỗi C5: cảnh kết chó chính diện chữ T.
