# 📦 KHO VFX CUTSCENE (anh 30/11)

Anh: "Lab có 2 phần — 1 là cảnh test, anh thấy ổn thì xoá đi; 2 là phần chính, VFX cutscene. Mỗi cái làm ra anh duyệt rồi thì lưu lại làm tiêu bản,
dùng lâu dài, tích thành 1 kho, dùng được cho cả phim lẫn game. Xử lý sao để thay vào được cho bất kỳ con nào cũng dễ."

## Cách tổ chức
- **Trong app**: menu chính → 🧪 VFX Lab → 2 phần: `LAB_TEST` (đang thử, duyệt xong XOÁ) · `LAB_KHO` (tiêu bản đã duyệt). Mỗi mục = 1 clip quay sẵn (`tools/x/lab-video.js <id>`).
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
