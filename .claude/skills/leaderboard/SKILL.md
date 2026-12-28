---
name: leaderboard
description: LEADERBOARD TUẦN "Memes in the Multiverse" — quét Short đã đăng trên kênh, tính trận mới, ra 2 ảnh bảng xếp hạng 9:16 trên Desktop và trình bày đủ theo khuôn anh chốt 14/12/2026. Dùng khi anh nói "leaderboard", "bảng xếp hạng", "xử lý leaderboard tuần này", "tuần này thêm trận nào", "thống kê trận". Windows + Mac.
---

# Leaderboard tuần (khuôn anh chốt 14/12/2026)

## Làm
1. `git fetch` + pull nếu thua.
2. 1 lệnh: `node tools/leaderboard/tuan.js` (Windows: `ELECTRON_RUN_AS_NODE=1 PYTHONUTF8=1 "/d/Microsoft VS Code/Code.exe" tools/leaderboard/tuan.js`).
   → tự quét kênh (make.js), ra 2 ảnh ở `Desktop/#Meme Battles/0. Leaderboard/`, in bản trình bày (cũng lưu `out/leaderboard/tuan-nay.md`). In lại không quét: `--khong-chay`. Muốn đếm theo số ngày thay vì so bản trước: `--ngay 14`.
3. "TÊN MEME LẠ" = tên gọi khác của meme ĐÃ CÓ trong sổ quay và mọi lần quay cùng 1 người thắng → tự thêm vào `BY_NAME` (make.js) rồi chạy lại.
4. Mở xem 2 ảnh (có mũi tên ▲ lên / ▼ xuống / NEW lần đầu, so với BẢN TRƯỚC (lần quét gần nhất cách ≥4 ngày) — make.js tự tính): dòng cuối không tràn viền, có chân trang `1/2` `2/2`, không ảnh đại diện hỏng.
5. Phát hành `tools/leaderboard/results.json,tools/leaderboard/history.json,js/sungjinchad-bong.js` (+ file sửa). File `sungjinchad-bong.js` = đội quân bóng của Sung Jin-Chad (meme đã thua hắn), make.js tự ghi.

## ⛔ Trận KHÔNG BIẾT ai thắng
Anh 14/12: "trận nào k biết kê r t trả lời cho nhanh, bảo bao lần r". → KHÔNG tự mò (không tải video về xem, không đoán theo W-L).
Kê HẾT 1 lượt ngay đầu câu trả lời, đánh số, để anh gõ "1 A, 2 B" là xong (cả mục "Chưa tính được" lẫn "Nên soát").
Anh trả lời → ghi vào `results.json` `win` + `src:"anh"`, chạy lại `tuan.js`, đưa ảnh mới.

## Trình bày cho anh (đúng thứ tự, gọn)
1. Trận cần anh trả lời (đánh số) — không có thì nói "không có trận nào cần hỏi".
2. Tổng: cũ → mới (+N trận), cũ = BẢN TRƯỚC anh đã đăng trên kênh (28/12 em lấy nhầm mốc 14/12 ra +25, đúng là +10). Kênh đăng 2 trận / ngày → 1 tuần tối đa ~14 trận, ra nhiều hơn là SAI MỐC, soát lại trước khi báo. Chỉ báo SỐ CUỐI CÙNG sau khi đã xử lý tên lạ (14/12 báo 11 giữa chừng rồi ra 14 → anh tưởng sai).
3. Bảng trận mới: # · trận · thắng.
4. Top 5 hạng: hạng · meme · thắng-thua · lên / xuống so tuần trước.
5. Nổi bật 2–4 dòng: con lên / xuống nhiều nhất, con bất bại, con lần đầu lên bảng.
6. Link 2 ảnh + mở thư mục trong Explorer.
Danh sách "đã quay chưa lên kênh": chỉ đưa khi anh hỏi, hoặc 1 dòng số lượng.
