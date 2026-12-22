# Việc dở 22/12/2026: shop áo Fourthwall (MITM) — anh hẹn CHIỀU 22/12 làm tiếp

## Đã xong
- Trang chủ Neo-Traditional Japanese ĐÃ NẰM TRÊN SHOP + đã lưu (khối Custom code, tràn viền; 2 phần mẫu Image banner + Featured collection chỉ ẨN). Shop: memeinthemultiverse-shop.fourthwall.com, vẫn "Coming soon" — KHÔNG tự mở bán.
- Áo Depressed Cat đã lên shop.

## Còn dở
1. Áo Doge × Buff Doge (Doge đứng trước, Buff Doge haki đỏ đen phía sau kiểu Stand): CHỜ ANH DUYỆT mẫu + giá đề xuất $20 (Gildan dày, rẻ) / $28 (Comfort Colors, đắt). Tin "push hết lên chiều làm tiếp" KHÔNG phải là duyệt.
   - File in + xem thử + ảnh nguồn (chỉ có trên Mac): `~/Desktop/#POD/Buff Doge - WOW (CHO DUYET)/`. Mẫu dựng: `tools/pod/mau/doge-stand.html`; dựng lại: `bash "<thư mục đó>/nguon/xemdoge.sh" "<thư mục đó>/nguon"` (chạy trong repo).
   - Anh gật → tạo 2 sản phẩm ẨN (`publishOnCreate:false`), đen + trắng, mặt sau = `Depressed Cat - PAIN/DUNG CHUNG…/2. BACK - dung chung.png`; bỏ chữ "(CHO DUYET)" ở tên thư mục.
   - Meme giữ NGUYÊN dáng gốc, 2 con tách rời; chỉ mượn bố cục / tỉ lệ JoJo, không vẽ lại dáng JoJo.
2. Anh tự thay ảnh in áo mèo TRẮNG trên shop bằng file `DUNG CHUNG (ao den + trang)` (đang dùng ảnh áo đen → nứt kem bị chìm).

## Mẹo sửa trang chủ shop (API không làm được)
- Mở cửa sổ trình duyệt riêng, ANH tự đăng nhập, Claude điều khiển qua CDP; xong tắt + xoá hồ sơ đăng nhập (22/12 đã xoá → lần sau anh phải đăng nhập lại).
- Địa chỉ quản trị: `admin.fourthwall.com/store/memeinthemultiverse/store-design/layout/index/` (tên cũ `mitm-ojh` đã chết, báo 404 / kẹt logo fw).
- Ô code chỉ nhận thay đổi khi BẤM RA NGOÀI ô; nút Save còn mờ = chưa nhận. Nút con mắt chỉ bấm được khi rê chuột vào dòng.
- Lưu xong phải tải lại + nhìn góc trên trang (22/12 lọt chữ "chs" thừa ở đầu file).

Xong hết thì xoá file này + dòng trỏ trong CLAUDE.md.
