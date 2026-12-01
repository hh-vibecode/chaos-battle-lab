# 📦 KHO VFX CUTSCENE (anh 30/11)

Anh: "Lab có 2 phần — 1 là cảnh test, anh thấy ổn thì xoá đi; 2 là phần chính, VFX cutscene. Mỗi cái làm ra anh duyệt rồi thì lưu lại làm tiêu bản,
dùng lâu dài, tích thành 1 kho, dùng được cho cả phim lẫn game. Xử lý sao để thay vào được cho bất kỳ con nào cũng dễ."

## (anh 01/12) ĐÃ CHUYỂN SANG LAB RIÊNG
- VFX Lab + rạp phim KHÔNG còn trong game. Xem ở Lab: repo `meme-anime-lab`, `lab/server.js` → http://localhost:8790 → tab **Kho VFX** (cảnh test · tiêu bản · kho khung VFX).
- Danh mục: `meme-anime-lab/lab/danh-muc.json` (`vfxTest`, `vfxTieuBan`, `phim`) · kho khung: `meme-anime-lab/lab/kho-vfx.json`.
- **Kho khung VFX** (15 đoạn 2–10s quanh khung impact, cắt từ video mẫu ngắn): file ở `D:\meme-anime-lab-videos\kho-vfx\<id>\` + Cloudflare R2 bucket `kho-vfx` (riêng tư, key `kho/<id>/…`, `tools/x/r2.js`).
  Mỗi đoạn: `cat.mp4` (đoạn cắt gốc). Nhóm sạch thêm `plate.mp4` + `plate/NNN.webp` + `mask/NNN.png` + `slot.json` (máy tự xoá nhân vật bằng rembg isnet-anime + lấp nền khung lân cận / inpaint).
  ⚠️ Máy tự xoá chỉ đạt ~một nửa (sót người, vá nhầm, xoá cả hiệu ứng gắn trên tay) → dùng thật phải xoá tay bằng skill `ghep-canh`. Nhóm hỗn loạn (Demon Slayer lửa, UNO người thật) máy không tách được.
- Cần dùng 1 đoạn cho meme nào: ANH BẢO → Claude nối sang game bằng lệnh (ghep-canh → khung `assets/img/<meme>/<PREFIX>_NN.webp` + `<PREFIX>.json` → 1 dòng `KHO_VFX` → gọi `_khoDraw` trong chiêu). Không có nút tự động.
- Video mẫu VFX: anh gửi ≤30s; chỉ lấy cảnh giao tranh dồn dập + hiệu ứng đẹp, bỏ cảnh thường, bỏ video kiến thức / bài giảng.
- Công cụ dò khung impact (khung khác hẳn CẢ khung trước LẪN khung sau → chớp, âm bản, tô 2 màu; cắt cảnh thì chỉ khác khung trước): bản nháp đã dùng 01/12 ở `D:\tools\tmp\cbl-work\kho\do-impact.py` (sẽ đưa vào repo lab khi dùng lại).

## Cách tổ chức
- **(cũ, trước 01/12) Trong app**: menu chính → 🧪 VFX Lab → 2 phần: `LAB_TEST` (đang thử, duyệt xong XOÁ) · `LAB_KHO` (tiêu bản đã duyệt). Mỗi mục = 1 clip quay sẵn (`tools/x/lab-video.js <id>`).
- **Trong code game**: `KHO_VFX` (js/game.js) = sổ tiêu bản → `_khoLoad(id)` tải khung + dữ liệu ô · `_khoDraw(id, ms, D)` vẽ 1 khung phủ kín màn
  (D = `{mir: lật ngang, eS: ảnh đối thủ lúc bắt đầu, art: bộ đệm tô}`) · `_bxdEnemyArt` tô đối thủ theo kiểu ô (toon theo bảng màu / tối theo cảnh).
- **Nguồn dựng**: skill `ghep-canh` — `tools/x/ghep/<id>.json` (cấu hình) + video mẫu `tools/x/_ref/` (không commit) → khung `assets/img/<meme>/<PREFIX>_NN.webp` + `<PREFIX>.json`.

## Vai trong 1 tiêu bản
- **Vai ĐÁNH** (người ra chiêu): vẽ SẴN vào khung (cần dáng riêng, điểm neo nắm đấm / tay…). Đổi sang meme khác = chép `tools/x/ghep/<id>.json`, đổi `img` / `anchorPt`
  ở các khoá của vai đánh → chạy lại ghep-canh → bộ khung mới (vài phút, không phải vẽ lại cảnh).
- **Vai ĐỐI THỦ** (người lãnh đòn): `dynamic:true` — khung để TRỐNG ô, game vẽ đối thủ THẬT của trận vào, tự tô cùng kiểu khung → dùng được cho MỌI meme, không phải làm gì thêm.
- Điểm chạm (`hitStar`): game vẽ sao + gai đè lên đối thủ đúng chỗ nắm đấm.

## Dùng cho PHIM
- Phim cine-kit: gọi cùng ý tưởng — vẽ khung `K.plates[fi]` lên canvas phim + vẽ ảnh meme vào ô theo `track.frames[fi].slots` (cùng công thức c / s / crop như `_khoDraw`). Khi cần thì tách `_khoDraw` thành module chung.

## Danh sách tiêu bản
| id | Tên | Vai đánh | Vai đối thủ | Khung | Clip Lab | Nguồn |
|---|---|---|---|---|---|---|
| `bx-baocat` | Punch impact (đấm bao cát → đối thủ) | Boxing Cat (BX_V_17 thủ thế → BX_V_25 tung đấm) | bất kỳ (toon cam + viền mực + lệch màu; đoạn tâm ngắm tối theo cảnh) | 36 khung 24 hình/giây = 1.5s, `assets/img/boxingcat/BX_DP_*` | `lab-bxdeath` | Pinterest 409053578669939911 giây 3.9–5.38 |

## Luật chung
- 🎞️ (anh 30/11, áp MỌI VFX / cutscene) MEME GIỮ NGUYÊN, LIỀN MẠCH trong 1 chuỗi: cùng chỗ, cùng dáng, KHÔNG nhảy lên xuống / phình co / trôi; CHỈ HIỆU ỨNG thay đổi (màu, sét, tâm ngắm…). Không cho meme "giật phình" theo khung chẵn lẻ. Nền mẫu có rung → CHỐNG RUNG nền (đo xê dịch từng khung, dời ngược, phóng nhẹ che mép) rồi đặt meme cố định.

## Thêm tiêu bản mới
1. Dựng bằng skill `ghep-canh` → khung + json vào `assets/img/<meme>/`, khai `js/asset-groups.js`.
2. Thêm 1 dòng vào `KHO_VFX` + chỗ gọi `_khoDraw` trong chiêu của meme.
3. Kịch bản quay trong `tools/x/lab-video.js` → mục trong `LAB_TEST` → anh duyệt → chuyển sang `LAB_KHO` + thêm 1 dòng vào bảng trên.
4. 🛑 RAM: xuất khung cuốn chiếu, mỗi lúc 1 việc nặng (luật RAM trong CLAUDE.md).
