---
name: ao-pod
description: THIẾT KẾ ẢNH IN ÁO bán POD (Fourthwall, shop MITM) từ meme của kênh — nhân vật anime ngầu, aura, nứt vỡ, chữ font anime, xuất PNG KHÔNG NỀN 4500×5400 đúng chuẩn in + ảnh xem thử trên áo, để vào Desktop/#POD. Dùng khi anh nói "làm áo", "thiết kế áo", "ảnh in áo", "POD", "merch", "mặt trước / mặt sau áo". Mac (cần node + playwright, python3 + Pillow, Real-ESRGAN).
---

# Ảnh in áo POD (mẫu đầu: Depressed Cat – PAIN, 22/12/2026)

## Chuẩn in
- Vùng in 15×18 inch → PNG **4500×5400, 300 dpi, nền trong suốt**. Áo mẫu: Comfort Colors đen. Vùng in khác thì đổi cỡ (xuat.js, soat.py nhận tham số).
- Mảng màu ĐẶC, mép gọn. ⛔ Không quầng sáng mờ, bóng mờ, khói mờ: in trên áo đen có lớp lót trắng, chỗ nửa trong suốt ra viền trắng lem. Aura = ngọn lửa phẳng 2 màu.
- Phần tối của nhân vật trùng màu áo → viền sáng quanh nhân vật để tách khỏi áo.
- Tối đa 3 màu nhấn (mẫu: kem, đỏ, tím) + màu nhân vật.

## 🎨 1 FILE DÙNG CHO CẢ ÁO ĐEN + TRẮNG (anh 22/12: chọn màu không chìm trên cả 2 nền, cho tiết kiệm)
- MẶC ĐỊNH làm 1 bản dùng chung, không làm 2 bản riêng (chỉ tách khi anh bảo).
- Nét đứng TRỰC TIẾP trên vải (vết nứt, mảnh vỡ, gạch, chữ phụ) = màu sáng vừa, tương phản ≥4 với cả đen lẫn trắng: đỏ `#e3203b` (4.2 / 4.6), tím `#8453ee` (4.1 / 4.7). Màu mới → tính tương phản cả 2 nền trước.
- ⛔ Kem / trắng / đen / xám đậm không đứng một mình trên vải. Chỉ đi CẶP: chữ mặt kem bọc viền đen dày + bóng đỏ, tím; nhân vật, đá có viền đen + viền sáng.
- Bảng màu nằm sẵn trong `tools/pod/mau/chu.js` (`R`, `V` đứng riêng; `W`, `K` đi cặp).

## 👕 Form chung mỗi mẫu (anh 22/12)
- ⛔ ANH DUYỆT ẢNH TRƯỚC, gật rồi mới đẩy lên shop.
- Mặt trước: nhân vật + hiệu ứng chiêu + chữ chốt ở cuối. Mặt sau: logo kênh (`memes-sau.html`). 2 màu áo đen + trắng. 2 loại vải: 1 rẻ, 1 xịn.
- KHUNG / HIỆU ỨNG / CÁCH ĐẶT CHỮ RIÊNG TỪNG MEME, không bê lại khung của meme trước (mèo = lửa đỏ tím + nứt; Doge = haki đỏ đen + chữ rải kiểu meme gốc, `doge-stand.html`).
- Dáng nhân vật GIỐNG MEME GỐC nhất. Dạng "Stand": con thường ở trước, con buff đứng sau.
- `tools/pod/vien.py` = thêm viền sáng + ghi dáng viền (vien.js) sau bước tách nền.

## 🛒 Shop Fourthwall
- Khoá `~/.config/chaos-battle-lab/fourthwall.txt` (không in, không commit). API: up ảnh `tools/pod/web/up-anh.py`, tạo áo `POST /products` type design (`publishOnCreate:false`, `colors`, `profitMargin`), danh mục áo `/product-templates/page/N`.
- API KHÔNG sửa được giao diện → trang chủ là khối Custom Code: mẫu `tools/pod/web/trang-chu.html` (Neo-Traditional Japanese) → `dung.js` → dán vào khối Custom code (anh dán tay, hoặc anh đăng nhập ở cửa sổ riêng rồi Claude dán; mẹo: `docs/notes/viec-do-22-12-shop-ao.md`).
- Xem giá vốn từng size trước khi đặt giá bán: Comfort Colors in 2 mặt vốn $21.40.

## Các bước
1. **Chốt ý:** nhân vật, chữ, mặt trước / sau, màu áo. Anh nói rồi thì làm luôn.
2. **Nhân vật (GPT, không tốn tiền):** `bash tools/x/gpt-image.sh "<lệnh>" ra.png --ref <ảnh mẫu> --green`.
   - Ref = đúng DẠNG anh cần (vd bản trong phim Final 2), giữ mặt meme, đúng form áo, đủ tay chân.
   - Dáng ĐANG RA CHIÊU, có chiều sâu (tay / chân thò về phía người xem). Không đứng im.
   - Trong lệnh: "flat cel shading, bold ink outline, full body, no effects, no text". Hiệu ứng và chữ làm bằng code.
3. **Tách nền:** `python3 tools/pod/tach.py ra.png nhan-vat.png` (phóng nét ×4, mép cứng, khử xanh).
4. **Soát cận mặt.** Mắt / chi tiết nhỏ GPT vẽ sai → vẽ đè bằng PIL. Rinnegan = vòng ĐỒNG TÂM quanh con ngươi, KHÔNG xoắn ốc.
5. **Dàn trang:** chép mẫu trong `tools/pod/mau/` (`nhan-vat-truoc.html` nhân vật + aura + nứt + chữ dưới; `memes-sau.html` chữ mặt sau), dùng chung `chu.js`.
   Vết nứt phải nhọn dần + rẽ nhánh như kính vỡ (không đều nét như mạch điện). Font Reggae One (giấy phép OFL, bán được); font khác cũng phải có giấy phép thương mại.
6. **Xuất + soát:**
   `export NODE_PATH=<thư mục node_modules có playwright>`
   `node tools/pod/xuat.js <mau.html> ra.png --src "<thư mục nguon>"`
   `python3 tools/pod/soat.py ra.png xem.png` → phải ✅ hết (tỉ lệ, dpi, lề, mép mờ, sót xanh, dung lượng).
   Rồi MỞ ẢNH XEM: chữ đọc được từ xa, không bị cắt, mặt đúng meme.
   Soát 2 LẦN trên cùng file: áo đen (mặc định) và áo trắng (`--ao 250,250,250`); ghép 1 ảnh xem 2 nền cạnh nhau rồi nhìn từng chi tiết có chìm không.
7. **Giao:** `~/Desktop/#POD/<Tên mẫu>/` = `1. FRONT - dung chung.png`, `2. BACK - dung chung.png`, `xem thu - 2 nen.png`, thư mục `nguon/`. Chèn ảnh vào chat.

## Lưu ý
- Repo CÔNG KHAI: ảnh nguồn + PNG in KHÔNG commit, chỉ để trên Desktop.
- ⛔ (anh 22/12) KHÔNG TỰ Ý SỬA Ý ANH. Nhân vật trong game / phim là bản anh đã tự mix: áo, mắt, dáng lấy ĐÚNG bản đó. Thấy có gì nên đổi thì NÓI TRƯỚC, anh gật mới đổi.
- Không ghi tên / logo, không vẽ chính nhân vật của anime khác lên áo (anh cũng chốt vậy).
- Mẫu Depressed Cat: anh duyệt áo choàng MÂY CUỘN ("đẹp hơn áo cũ") → áo sau của nó dùng lại bản này.
- Chữ thương hiệu mặt sau: "MEMES IN THE MULTIVERSE" (đúng tên kênh).
