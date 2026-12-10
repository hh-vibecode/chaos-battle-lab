# VIỆC DỞ 10/12 — meme mới ROBBIE ROTTEN (We Are Number One)

Anh giao 10/12: "làm tự, tự kiếm ảnh + gif mà làm", "cơ chế tấn công giống sound meme bài hát của nó", "lấy mấy phần signature".
Key `robbierotten`, tên hiện "Robbie Rotten". Chưa nối vào game, chưa chạy thử.

## ĐÃ XONG (đã đẩy lên main, game CHƯA nạp nên không ảnh hưởng)
- Nguồn: video gốc kênh LazyTown `PfYnvDL0Qcw` (yt-dlp đã cập nhật 2026.12.06, cần `--js-runtimes deno`, PATH có `D:/tools`).
  Video + phụ đề + khung tách nền còn ở `D:\tools\tmp\cbl-work\wano\` (wano.mp4 23 MB, `cut/`, `out/`). Xong hẳn việc thì xoá.
- Nhạc `assets/audio/rr_song.mp3` = medley 26.6s (-12.4 LUFS) nối 4 đoạn signature (nối mềm 40ms):
  35.83–40.25 (điệu kèn + "We are number one") · 93.15–102.75 (net… Go! Throw it on him, not me!) ·
  104.95–114.85 (watch and learn… banana peel… What are you doing?!) · 164.45–167.25 ("We are number one" cuối bài).
- Ảnh `assets/img/robbierotten/`, cao 640, cắt từ video bằng rembg birefnet-lite (`tools/x/rr-mk-assets.py`):
  RR_POINT (46.2s, chỉ tay — ảnh chính) · RR_SING (46.6) · RR_SMIRK (47.0) cắt chung 1 khung · RR_LAUGH (36.0, ĐÃ LẬT ngang cho cùng hướng trái) ·
  RR_BANANA (106.0, cầm vỏ chuối) · RR_TRIO (159.8, bộ 3 tay sai) · RR_PEEL (vỏ chuối, GPT vẽ phông xanh + gkey).
  Avatar + thumb ở `assets/avatars/robbierotten/`. Ảnh xem trước: `out/review/wano/` (assets.jpg, cuts.jpg, peel.jpg).
- Logic `js/robbierotten.js` (khối RR_* / _rr*): đã viết, CHƯA chạy lần nào.
  Đồng hồ = performance.now() (khớp tiếng cả trong máy quay), không đếm tick. Mốc chữ `RR_T` (giây trong medley, đã bắt điểm bật âm).
  Đá theo phách (mỗi 2 phách, 26) · "We/are/number" 16 mỗi chữ + "ONE!" 70 văng, bộ 3 tay sai bật sau lưng ·
  "Go!" ném lưới → chụp địch đứng hình tới 13.35s (55), 30% chụp NHẦM Robbie (chữ "NOT ME!") ·
  "here's the deal" ném vỏ chuối, vỏ bám chân địch → "SLIP" ngã nằm ngang (45) + "SLIDE" trượt dài, đập tường +40 ·
  "PEEL" Robbie cười · tay sai tự trượt ngã ("What are you doing?!", không dame) · điệp khúc cuối 22×3 + 110.
  Tay sai chỉ là hình (KHÔNG có máu → không phải quân triệu hồi). Lưới vẽ bằng code (mắt thoi nét thừng).
  Vỏ chuối khác Poor Dog (bẫy dẫm): ở đây chạy theo LỜI, tới chữ là ngã + trượt dài.

## CÒN LÀM (theo thứ tự)
1. Chạy `"/d/tools/rea-video/.venv/Scripts/python.exe" -I tools/x/rr-hook.py` → móc vào game.js / index.html / asset-groups.js
   (CHAR_DEFS facing:'left', FIRST_ATTACK_CD, avatar, POSE_SLOT, AUDIO_SAMPLES + SND_MUSIC + SND_LUFS, BL_VS 6 câu, FACTS, BLURB, BLURB_SHORT,
   CD_OF `_rr.nx`, CHARS_OWN_SOUND, _rrTick trong _updateCore, return trong doAbility, khoá di chuyển, _rrPose, _rrFrame, _avMul,
   `_hardCC` thêm `_rrNet/_rrSlip`, tư thế nằm `_rrSlipPose`, `_rrDrawOver`, `_rrWorldTick` trước `_bounceFighters`, reset `rrFx=[]`, `_rrMusic` vào `_stopFighterSfx`).
   Script assert từng chỗ đúng 1 lần — game.js đổi thì sửa neo. Kiểm cú pháp bằng `new Function(...)` như mọi lần. Xong thì xoá `tools/x/rr-hook.py`.
2. Chụp thử `tools/x/match-shot.js out/review/wano/shots --p "robbierotten:popcat" --at 3.3,4.2,8,11.8,12.6,15.2,18,19.4,21,24.6,25.2`
   (giây trận ≈ giây bài + ~0.5s chờ vào trận). Soát: cỡ thân (3 khung hát + khung rộng), hướng mặt, tay sai không đè thanh máu, lưới phủ đúng người,
   bị lưới / trượt thì ảnh đứng yên (chụp 2 khung cách 0.3s), chữ lời bài không che, vỏ chuối bám chân.
3. Nghe khớp: tiếng có tới đúng chữ không — quay thử HD 720 (`render-match … --w 720`), so khung chữ "ONE" / "Go!" / "peel".
4. Cân: `tools/x/sim.js robbierotten --vs popcat --immortal --n 6` → ~1000 dame / 25s (chỉnh RR.KICK / ONE / FIN_ONE). Thắng-thua: vs huhcat ≤10 trận.
5. Ghi mục Robbie vào `docs/notes/memes.md` (cơ chế + ý tưởng nâng chất), chèn ảnh duyệt cho anh, phát hành (`--files` đủ ảnh / nhạc / js).
6. Dọn: `D:\tools\tmp\cbl-work\wano\`; thư mục mô hình rembg bị lặp `D:\tools\rembg-models\models\models\` (224 MB, lần chạy Python tự tải) — gộp hoặc xoá bản thừa.

## Ý tưởng chờ anh (chưa làm)
- Robbie hiện "God himself" (ảnh Robbie tím vàng "last image before death") khi sắp chết → sống lại 1 lần (lật kèo).
- Kèo định mệnh Robbie × Ricardo: thi nhảy.
