---
name: xuat-video
description: Xuất video MP4 của Chaos Battle Lab trên MacBook — phim Meme Cinema (render-cine.js), trận đấu giả lập 1vs1 (render-match.js), 2vs2 (render-duo.js), Boss Raid (render-boss.js). Chuẩn định dạng của anh, lệnh chạy nền, cách quay lại CHỈ đoạn bị sửa thay vì cả phim. Dùng khi anh bảo xuất / quay / render video. CHỈ chạy trên Mac (cần node + playwright + ffmpeg); máy Windows không xuất video.
---

> 🎞️ (anh 04/12) Trận quay **60fps** (`--ofps 60`, giờ là mặc định render-match) — đừng ép `--ofps 50` nữa.
> ✂️🚫 (anh 04/12) Video trận: giao BẢN GỐC render-match (không `short-open.py`, không cắt đuôi) — anh tự làm mở đầu + cắt cuối.

> 🎞️🔊 (anh 14/12) PHIM DÀI (tập ghép / bản 4K cho anh dựng CapCut) → giao 2 FILE RIÊNG: `<tên> - chi hinh (khong tieng).mp4` + `<tên> - chi tieng.m4a` (cùng độ dài, mốc 0). Đổi tiếng sau = chỉ thay file `.m4a` (`tools/x/thay-tieng-phim.py … --out "<tên> - chi tieng.m4a"`).

# Xuất video (macOS)

> 🐢 **(anh 24/11: "không lag", "biết lượng sức mình") MacBook Intel 16GB: phim 4K xuất `--jobs 1` + `taskpolicy -b` (ưu tiên nền) — 3 tiến trình làm máy đứng (load 50–80, swap). XUẤT TỪNG TẬP riêng (fin1, fin1c5, …) rồi mới ghép, không hạ chất lượng cho nhanh.**
> 😴 **(anh 23/11 bực: "không biết để ý máy ngủ à") MỌI lệnh xuất dài trên Mac phải bọc `caffeinate -i …`** (máy ngủ = xuất dừng, 23/11 mất ~20 phút). Gập nắp vẫn ngủ → nhắc anh mở nắp + cắm sạc. Chạy nền thì cứ ~10 phút soát log một lần, dừng / lỗi là báo anh ngay.
> ⏯️ **Phim xuất lâu → LUÔN `--cache --chunk 5`** (anh dặn 4/11: phải tắt máy được giữa chừng): chạy lại đúng lệnh là xuất tiếp phần còn thiếu. render-cine đã bật GPU (nhanh ~5.6×).
> 🎞️ **50fps mặc định cho MỌI video** (anh chốt 3/11, dọc lẫn ngang): render-match / render-duo giả lập vẫn 60 tick/s (`--fps`, đừng đổi) nhưng xuất `--ofps 50`; render-cine `--fps` mặc định 50. Ghi chú 60fps / 30fps cũ bên dưới là trước ngày này.

> 🔊 **(anh 24/11) TIẾNG MÁY GIẬT khi đang xuất = trình duyệt ngầm phát tiếng thật** (bị `taskpolicy -b` bóp CPU → coreaudiod quá tải → CapCut / YouTube cũng giật, tưởng hỏng loa). Mọi `chromium.launch` / Chrome headless PHẢI có `--disable-audio-output` (`--mute-audio` không đủ). Đang quay thì soát `/usr/bin/log show --last 2m --predicate 'process == "coreaudiod"' | grep -c HALS_OverloadMessage` = 0. Kẹt rồi: `osascript -e 'do shell script "killall coreaudiod" with administrator privileges'`.
> 🔉 **(anh 24/11) Video trận tự CÂN ĐỘ TO**: render-match đo bản trộn và đưa về −14 LUFS CẢ 2 CHIỀU (to thì hạ, nhỏ thì tăng tối đa +10 dB — anh dặn "cả to lẫn bé") + chặn đỉnh −1 dB. Trước đó trận nhiều tiếng (Commeowder 190 tiếng) ra −8 LUFS = bẹp tiếng, loa laptop rè. Soát: `ffmpeg -nostats -i x.mp4 -vn -af ebur128 -f null - 2>&1 | grep ' I:'`.
> ⚡ **(anh 25/11) TRẬN ĐẤU quay NHANH 5–10 phút/trận như xưa**: `caffeinate -i nice -n 5 node tools/render-match.js … --par 2` — KHÔNG `taskpolicy -b` cho trận (macOS bóp CPU nặng: 24/11 có trận mất 5 tiếng). `taskpolicy -b` + `--jobs 1` chỉ giữ cho PHIM 4K dài. Chạy thử vừa đủ (`--want 3 --min 6`). Máy phải CẮM SẠC: chạy pin là máy vẫn tự ngủ dù có caffeinate (24/11 21:12, pin 32%).

Bài học: có lần phim 4 phút mất 4–5 TIẾNG vì mỗi lần sửa 1 cảnh lại quay lại CẢ phim ở độ phân giải cao.
Nguyên tắc: **xem thử rẻ → sửa → chỉ quay lại đoạn bị sửa → bản cuối 1 lần.** Luôn chạy NỀN (run_in_background) và báo anh tiến độ.

## Chuẩn định dạng (anh dặn 28/10/2026) — áp cho CẢ phim lẫn trận đấu giả lập
| Khung | Độ phân giải | Phim (render-cine) | Trận đấu |
|---|---|---|---|
| 16:9 ngang | **4K 3840×2160** | `--wide --4k` | (Boss Raid — xem "Cần làm") |
| 9:16 dọc | phim **4K 2160×3840** (anh chốt 3/11: phim luôn 4K) · trận **3K 1620×2880** | phim: mặc định (không cờ) | `render-match --w 1620` (render-queue.sh đã đặt sẵn) |
Anh không nói khung nào → mặc định DỌC 3K (anh: "dọc 3k chứ").

## Phim Meme Cinema — `tools/render-cine.js <film> <out.mp4> ...`
Phim có sẵn: `war`, `l2e2`, `l2e3` (bảng `FILMS` đầu file). Phim dựng bằng CINE-KIT (`js/film-<id>.js`, vd `dvc`) thì gõ thẳng `<id>` — tự nhận, không cần thêm vào `FILMS`. Mặc định 30fps, 6 tiến trình song song.
1. **Xem thử nhanh** (soát cảnh, thời lượng, tiếng): `--scale 0.5` (+ `--from A --to B` nếu chỉ cần 1 cảnh). Rẻ gấp ~10–16 lần bản 4K.
2. **Bản thật — công thức NHANH NHẤT**:
   - ⚠️ **Mac: KHÔNG dùng `--webcodecs`** (30/10: đoạn 600 khung ra video chỉ 1.4s — dấu thời gian sai, phim 40s thành 3.5s). `--hw` cũng chưa kiểm trên Mac. Dùng lệnh mặc định dưới.
   - 16:9: `node tools/render-cine.js l2e3 out/l2e3-16x9-4k.mp4 --wide --4k --cache`
   - 9:16: `node tools/render-cine.js l2e3 out/l2e3-9x16-4k.mp4 --cache` (render-cine mặc định 4K)
   - Xong luôn soát độ dài: `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>` phải khớp độ dài phim.
   - `--cache`: cắt phim thành đoạn 20s (`--chunk`) lưu ở `<out>.chunks/` và GIỮ LẠI.
   - `--webcodecs`: trình duyệt tự nén H.264 (phần cứng VideoToolbox, không có thì nén phần mềm của trình duyệt) → bỏ khâu JPEG 4K +
     chuyển ~10MB/khung + ffmpeg nén lại (mỗi khung chỉ còn ~55KB). Trình duyệt không hỗ trợ thì tự in `↩` và quay về JPEG.
   - `--hw`: khi rơi về JPEG thì ffmpeg nén bằng VideoToolbox thay libx264 (CPU dành cho việc vẽ).
   - **Số tiến trình (Mac, anh 24/11): `--jobs 1` + `taskpolicy -b` — XUẤT TỪ TỪ, không cần nhanh. (Ghi chú cũ: mặc định 3) KHÔNG tăng** — từng chạy nhiều tiến trình bị TRÀN RAM (mỗi trình duyệt giữ canvas 4K ~1–2GB) → MacBook swap, vừa lag vừa lâu.
     Trước khi chạy bản 4K: đóng bớt app nặng; Activity Monitor báo "Memory Pressure" vàng/đỏ → dừng, chạy lại `--jobs 2` (đoạn đã xong được giữ nhờ `--cache`).
   - Mỗi đoạn in `⏱️ … boot Xs · vẽ Y ms/khung · đẩy Z ms/khung` → biết còn chậm ở khâu nào.
3. **Anh góp ý sửa 1 cảnh** → sửa code, rồi chạy LẠI ĐÚNG lệnh bước 2 + `--redo <giây đầu>-<giây cuối>` của cảnh đó (nhiều cảnh: `--redo 10-25,80-95`).
   Chỉ các đoạn 20s chạm khoảng đó bị quay lại; phần còn lại dùng lại, tiếng trộn lại toàn bộ (nhanh).
   Sửa thứ dùng CHUNG cả phim (hàm vẽ chung, nhạc, cỡ chữ…) → `--redo all`.
   Không biết cảnh nằm giây nào: tra mốc thời gian trong hàm phim (js/cine-*.js) hoặc xem bản thử bước 1.
4. Bị đứt giữa chừng (tràn RAM…) → chạy lại y lệnh: đoạn đã xong được giữ. Máy lag / tràn RAM → `--jobs 2`.
5. Ghép mở đầu: `--intro boss.mp4`.

## 🔊 Tiếng khớp hình trong video trận (sửa 1/11 — anh hay kêu "sound bị chậm")
- `tools/mix-plan.py` (render-match + render-duo): tiếng hiệu ứng TỰ bỏ qua khoảng lặng đầu file (145/326 file im >0.1s, 33 file >0.5s) → bật đúng khung gọi, trễ ~12ms.
- Nhạc (`SND_MUSIC`) chạy ĐÚNG tốc thật + giữ cao độ (`atempo`), không cắt đầu — hình bám theo vị trí nhạc (Azel ×1.15; trước ép ×1 nên lệch 13%, tới 3.8s cuối trận).
- Thấy lệch: đừng đoán — ghi log `__vt` / `__vpos(a)` bằng `--inject`, hoặc đo độ lên tiếng file: nguyên nhân thường là ở file âm thanh hoặc logic game gọi tiếng muộn.

## Trận đấu giả lập 1vs1 — `tools/render-match.js out.mp4 --a <key> --b <key>`
- 🔵🎄 (anh 03/12) TRẬN 1VS1: SÀN XANH (`blue`) mặc định; RIÊNG THÁNG 12 ĐAN XEN với sân Giáng Sinh `noel` (nền cực quang + viền đỏ trắng + dây đèn cũ, MẶT SÀN TÍM) → quay video thì trận trước xanh, trận sau thêm `--arena noel`. Không dùng beach / xmas cho 1vs1; tím trơn (`--arena space`) chỉ khi anh bảo. Commenter giữ sàn tuyết; 2vs2 / Last One Standing vẫn chọn sân bằng `--arena`. Các dòng chọn sân bên dưới KHÔNG áp cho 1vs1.
- 🏟️🎨 (anh 26/11) **Sân `--arena <key>`**: luân phiên sân giữa các Short, NHƯNG chỉ chọn sân ĐỐI MÀU với cả 2 meme — không chọn sân trùng / gần màu meme (vd Gigacat màu kem ✗ Beach). Phân vân thì chụp thử 1 khung ở 2 sân, chọn sân meme nổi hơn. Chi tiết màu từng sân: CLAUDE.md mục 5 SÂN.
- Mặc định: chạy thử 10 trận (`--best`), chọn trận SÁT NÚT nhất (con thắng còn ít máu nhất), quay 2K 9:16 60fps.
- Nhanh hơn: `--hw`. `--par 2` (chạy thử 2 trận cùng lúc, kết quả y hệt) CHỈ khi máy đang rảnh — KHÔNG dùng `--par` lớn hơn (MacBook lag, chậm hơn).
- Ý muốn của anh: `--win a|b` (bên trái/phải thắng), `--close 0.25` (thắng còn ≤25% máu). Đã có seed ưng → `--seed N` (bỏ qua chạy thử).
- Chỉ xem kết quả, không quay: `--sim 10`.
- Trận phải có DIỄN BIẾN riêng (vd Bread Cat bị huỷ đúng 2 lần mới thắng, Mewing xoá địch bằng Hollow Purple): `--inject f.js` định nghĩa `window.__director=()=>'breaks='+N` (móc vào hàm game qua `window._bcBreak=...`) + `--dirok 'breaks=2$'` → chỉ nhận trận có dòng đạo diễn khớp mẫu.
  ⛔ `--inject` CHỈ để ĐỌC/đếm diễn biến — KHÔNG được sửa hàm game để ép kết quả (anh cấm 10/11). Không ra trận đúng ý → báo anh.
  ✅ NGOẠI LỆ (anh 08/12): meme SKILL NGẪU NHIÊN (Skyrim Guard gọi sự kiện, Maxwell xoay món…) ĐƯỢC ép chọn skill / sự kiện (`tools/x/lab/steer-*.js`); kịch bản mở đầu / cutscene anh giao (vd `larry-portal.js`) cũng được. Phần đánh còn lại vẫn tự nhiên.
- Ví dụ: `node tools/render-match.js out/marmot-vs-ninja.mp4 --a saiyanmarmot --b ninjacat --hw`
### 📂 (anh 29/11) Trận quay xong → `~/Desktop/#Meme Battles/Lô DD-MM/` (thư mục theo NGÀY QUAY của lô), không để lẫn ngoài thư mục chính.

### 🎬 MỞ ĐẦU SHORT "cận mặt → kéo ra" (anh DUYỆT 29/11 — áp MỌI trận quay Shorts)
- Quay LUÔN kèm `--inject tools/x/tl-inject.js` → ra `<video>.tl.json` (vị trí + máu từng khung; chỉ đọc, không đổi trận). Có `--inject` khác (vd inject-diemnhan.js) thì nối 2 file thành 1 rồi truyền.
- Quay xong: `python3 tools/x/short-open.py out/X.mp4 --lead 0.2 --fill 0.95 --hold 0.25 --out "out/X - mo dau.mp4"` → video vào thẳng lúc còn 0.2s là 2 con chạm, khung đầu CẬN 2 mặt (~x1.5), giữ cận qua cú chạm đầu rồi kéo ra toàn sân, xong trong 1.5s; phần sau y video gốc. Bản đưa anh = bản " - mo dau".
- Video trận đưa anh: TỐI ĐA 28s (trừ trận có cutscene đặc biệt).
- ⚡ (anh 02/12, `docs/notes/nhip-don-dap-kenh.md`) Lọc seed / soát video: 15s đầu phải va chạm + nhảy số dày (trống sự kiện ≤ 1,5s), cả trận không quãng > 2s 2 con đi bộ né nhau.
  Dài 30–39s vẫn được nếu giây nào cũng có chuyện; cutscene trong trận không được làm mất thanh máu.
  🔊 Âm thanh: ưu tiên seed mà tiếng meme đặc trưng / va chạm vang dày (~1–2s một lần), không quãng im > 2s; cặp đấu có meme NHẠC thì đoạn nhạc phải có nhịp.
  Lỗi tiếng sau khi quay → chỉ thay track tiếng (`--redub`), không quay lại hình.

### ✂️ KẾT SHORT = CẮT NGAY CAO TRÀO (anh 02/12 — áp MỌI trận)
- Cắt ngay lúc đòn quyết định vừa nổ / thanh máu vừa về 0 (+tối đa ~0,3–0,5s cho cú nổ chạm đỉnh). Đọc giây hạ gục trong `<video>.tl.json` (máu về 0).
- KHÔNG giữ cảnh zoom mặt con thắng đứng im, không chờ hết nhạc / câu thắng ("meo"…). Dưới sàn trống hẳn: không CTA, không info (đã tắt trong game, `CTA_OFF` + `INFO_OFF`).
- Trận Lore có chi tiết hé lộ cuối (mắt mở, cổng không gian…): cắt hết video ngay lúc nó vừa chớp lên.
- Báo anh: ghi giây hạ gục + giây cắt cuối (2 số lẻ). Lý do + việc dở: `docs/notes/toi-uu-cuoi-video.md`.

2vs2: DÙNG `render-match.js out.mp4 --a k1,k2 --b k3,k4 [--win a|b|any] [--domain 4.5] [--inject f.js]` (11/11: có nhạc ảo → meme nhạc như Azel/Guitar/Muỗi khớp tiếng; chọn trận đội thắng còn ít máu nhất). `render-duo.js` cũ cho nhạc chạy giờ thật → meme nhạc lệch tiếng, đừng dùng.
Đấu 4 (LAST ONE STANDING): `render-match.js out.mp4 --ffa k1,k2,k3,k4 --win <key|any>` (chạy thử có tính cả cảnh kết → con thắng chắc chắn sống tới cuối video). Boss Raid: `tools/render-boss.js out.mp4 [--sec 13]`.

## 🩹 VÁ 1 ĐOẠN vào video đã quay (anh 24/12 "nhờ m sửa hộ vì m có công cụ mà")
Anh chỉ ra 1 khung / 1 đoạn lỗi hình và nói "k cần xuất lại" = KHÔNG quay lại cả trận, nhưng PHẢI sửa thẳng vào video cho anh (không đưa 1 tấm ảnh bắt anh tự ghép).
1. `python3 tools/x/va-doan.py --khoa "<video>.mp4"` → chọn a, b = 2 khung khoá bao quanh chỗ lỗi.
2. `render-match out/va/moi.mp4 …` đúng seed / sân / `--inject` / `--w` / `--ofps` cũ + `--khung a-b` (~2 phút).
3. `python3 tools/x/va-doan.py "<video>.mp4" out/va/moi.mp4 a "<video ra>.mp4"` → khung khác, tiếng, chỗ anh cắt bằng QuickTime giữ nguyên byte. Soát bằng `psnr` + xem dải khung. Ra file mới cạnh bản cũ, không đè.

## Theo dõi + báo anh
- Chạy nền, đọc log định kỳ: render-cine in `khung i/N` mỗi 10 khung; render-match in `thử #k`, `⏱️ chạy thử mất…`, rồi `Ns video`.
- Ước thời gian từ tốc độ vài phút đầu rồi báo anh; xong gửi đường dẫn file + thời lượng + seed (trận đấu).
- Quay vào `out/` (gitignore) — KHÔNG commit mp4. Xong (đã soát độ dài) → CHUYỂN file cuối sang `~/Desktop/#Meme Battles/` (anh dặn 21/11, cả phim lẫn trận; thumbnail vào thư mục con `<Tên> thumbnail/`). `*.chunks` giữ ở `out/` tới khi anh duyệt.
- Máy Mac thiếu `playwright` trong repo (21/11): chạy kèm `NODE_PATH=$(dirname $(find ~/.npm/_npx -maxdepth 3 -type d -name playwright | head -1))` — có sẵn bản trong bộ đệm npx, Chromium ở `~/Library/Caches/ms-playwright`.

## ⚠️ Cần làm / chưa kiểm (28/10/2026)
- `--par`, `--hw` (render-match) và `--cache`, `--redo`, `--hw`, `--webcodecs`, số tiến trình tự động (render-cine) viết trên máy Windows, CHƯA chạy trên Mac.
  Phần nén WebCodecs đã thử trong Edge trên Windows: ra H.264 chuẩn (SPS/PPS/IDR), 4K ~55KB/khung, nén phần mềm ~85ms/khung.
  **Lần đầu trên Mac — chạy bài đo này rồi ghi kết quả vào đây:**
  1. `node tools/render-cine.js l2e3 /tmp/a.mp4 --wide --4k --from 0 --to 20 --jobs 1` → ghi dòng `⏱️` (cách JPEG cũ).
  2. Y lệnh + `--webcodecs` → so `vẽ ms/khung` + `tổng`; mở file xem hình/tiếng đúng chưa. Hỏng/chậm hơn → bỏ `--webcodecs` khỏi công thức.
  3. `--cache` 2 lần (lần 2 thêm `--redo 0-10`) → chỉ đoạn đầu được quay lại.
  4. `render-match ... --best 4 --par 2 --hw` → so thời gian `⏱️ chạy thử` với `--par 1`; máy lag thì bỏ hẳn `--par`.
  5. render-cine: so `--jobs 2` với `--jobs 3` trên cùng đoạn 20s → chọn số nhanh hơn MÀ máy không lag, ghi vào đây.
  Lỗi `h264_videotoolbox` → bỏ `--hw`. Kiểm xong thì sửa mục này thành kết quả thật.
- `render-boss.js` đang CỨNG 1920×1080 (16:9 Full HD) — chưa đúng chuẩn 16:9 = 4K. Ghép vào phim 4K bằng `--intro` thì bị phóng lên mờ. Cần sửa cho vẽ 3840×2160.
