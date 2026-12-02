---
name: ghep-canh
description: GHÉP MEME VÀO CẢNH HIỆU ỨNG MẪU (anh 30/11) — lấy đúng đoạn hiệu ứng trong video mẫu anh gửi (impact frame, tranh tô phẳng, bóng đen / trắng, sét…), XOÁ nhân vật gốc, đặt meme của mình vào tô cùng kiểu (bảng màu khung, viền mực), giữ nguyên hiệu ứng; vai "đối thủ" để thành Ô TRỐNG game tự vẽ đối thủ thật lúc chạy. Dùng khi anh gửi cảnh hiệu ứng muốn "thay nhân vật vào", hoặc làm cutscene chiêu cho meme. CHỈ cảnh hiệu ứng / tô phẳng — KHÔNG cảnh quay thật. Windows + Mac.
---

# Ghép meme vào cảnh hiệu ứng (bản đầu 30/11 — Boxing Cat DEATH PUNCH, anh: "đẹp, thay luôn đòn kết liễu cũ")

## ⚡ Cutscene giữ nhịp game (anh 02/12, `docs/notes/nhip-don-dap-kenh.md`)
- Khung ghép phủ màn KHÔNG được che mất thanh máu: vẽ lại thanh máu 2 meme lên TRÊN khung cutscene (hiện `_bxDeathScreen` / `_feBoomScreen` vẽ sau world nên đè mất máu — cutscene MỚI phải chừa; cutscene cũ chờ anh bảo mới sửa).
- Cú chạm trong cutscene = máu đối thủ tụt + số dame bật NGAY lúc đó. Cả chuỗi cutscene ngắn: mỗi đoạn hiệu ứng 1–1,5s, không đoạn tích tụ / tạo dáng > 0,6s, rồi trả về trận.

## 🛑 RAM trước hết (anh 30/11)
- Trang ghép chạy CUỐN CHIẾU (mỗi khung xong là thu nhỏ + xuất ngay, bỏ bản lớn) — ĐỪNG sửa thành giữ cả loạt khung lớn trong bộ nhớ (đã làm máy anh hết bộ nhớ ảo).
- cdp.js có `ram-guard.js` (RAM trống < 2500 MB / bộ nhớ ảo trống < 3000 MB → tự dừng). Xong việc: `cdp.js --stop` + `serve.js --stop --port 8765`.

## 🎞️ LUẬT LIỀN MẠCH (anh 30/11, áp MỌI VFX / cutscene) MEME GIỮ NGUYÊN, LIỀN MẠCH trong 1 chuỗi: cùng chỗ, cùng dáng, KHÔNG nhảy lên xuống / phình co / trôi; CHỈ HIỆU ỨNG thay đổi (màu, sét, tâm ngắm…). Không cho meme "giật phình" theo khung chẵn lẻ. Nền mẫu có rung → CHỐNG RUNG nền (đo xê dịch từng khung, dời ngược, phóng nhẹ che mép) rồi đặt meme cố định.
- Cách làm: cfg.stab (đoạn + khung chuẩn + vùng nền để dò) → trang tự đo xê dịch, chống rung nền; trong 1 đoạn để pt / c của meme CỐ ĐỊNH (1 khoá), không nội suy lệch nhau.

## Quy trình
1. Video mẫu → `tools/x/_ref/<tên>.mp4` (yt-dlp ở `D:\tools\yt-dlp`, gitignore). Hỏi / xem anh muốn đoạn giây nào (chỉ đoạn hiệu ứng).
2. Bảng khung có LƯỚI 10% để đo: `tools/x/ghep-canh.html?mode=sheet&src=tools/x/_ref/x.mp4&a=3.9&b=5.5&step=0.0833&w=300&cols=5` (cdp: `waitfor window.__done` → `evalsave grid window.__png`).
   Đo viền đen (letterbox) trên khung GỐC → `crop:[y0,y1]` (vd đoạn Boxing Cat 0.0914–0.9086).
3. Viết `tools/x/ghep/<id>.json` (mẫu: `bx-baocat.json`). Mỗi `actor` = 1 nhân vật trong cảnh, `keys` theo giây (hộp nội suy giữa 2 khoá, tham số khác lấy theo khoá trước):
   - `box` hộp nhân vật gốc (tỉ lệ khung) — vùng xoá · `own` màu của nhân vật (chỉ định khi màu đó cũng có ở nền, vd bóng đen) · `keepThin` (≈0.007–0.009) giữ VẠCH MẢNH (tâm ngắm, sét, vạch sàn) không bị xoá
   - `img` ảnh GỐC của meme (đổi theo khoá: thủ thế → tung đấm) · `flip` · `anchorPt` điểm neo trong ảnh (nắm đấm…) + `pt` điểm đó trên khung + `h` cao × khung
   - `style:'flat'` + `palette` (tối → sáng) tô meme đúng bảng màu khung (1 màu = bóng; 4 màu = toon) · `outline` viền mực · khung ảnh tối: `style:'photo'`
   - `eraseBox:true` xoá cả hộp (vật nhiều màu như bao cát) · `blob:[r,g,b]` phủ mảng bóng mép gợn che phần sót (kiểu bóng đổ của chính mẫu)
   - `dynamic:true` = Ô ĐỐI THỦ: chỉ xoá + ghi từng khung `{c tâm, s rộng × khung, style, palette, dark, fringe}` → game vẽ đối thủ thật. `preview` = ảnh thử để xem trước. `hitStar` (ở vai đánh) ghi điểm đấm → game vẽ sao + gai đè lên đối thủ.
4. Chạy: `goto tools/x/ghep-canh.html?mode=run&cfg=tools/x/ghep/<id>.json` → `waitfor window.__done` → `evalsave run window.__png` (bảng xem trước) → soát từng khung, sửa khoá, chạy lại.
5. Xuất cho game: `evalsave <TÊN>_00 window.__exp(0)` … từng khung (webp rộng `expW`, đã cắt `crop`, Ô ĐỐI THỦ để trống) + `eval window.__json` → `<TÊN>.json`. Chép vào `assets/img/<meme>/`, khai `js/asset-groups.js`.
6. Game: phát khung phủ kín màn trong lúc đứng hình (mẫu: `_bxDeathScreen` / `_bxdEnemyArt` trong js/game.js — tô đối thủ 1 lần / kiểu, vẽ vào ô, lật ngang khi meme đứng bên phải).
7. Quay clip VFX Lab (`tools/x/lab-video.js`) + chèn PNG khung chính vào chat cho anh duyệt.

## Bài học (30/11)
- Hộp xoá không được chạm vật cần giữ (chân đế bao cát bị cắt vuông vì hộp cô gái kéo quá xuống) → cắt hộp tới hông, phần chân dùng `blob`.
- Dò viền đen tự động lệch khi khung ghép có mảng tối ở mép → luôn ghi `crop` đo trên khung gốc.
- Ảnh meme bè ngang (tay duỗi) → neo theo điểm (`anchorPt` + `pt` + `h`), không vừa hộp.
