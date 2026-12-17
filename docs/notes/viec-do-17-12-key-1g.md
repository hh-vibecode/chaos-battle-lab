# Việc dở 17/12 tối — 18 KEY cảnh 1G (Final Part 2), giao phiên MAC làm nốt

> ⛔ (anh 17/12 tối) BỎ VIỆC NÀY: anh chê bộ key GPT "xấu, không ra chất", chốt làm 1F + 1G bằng 1 clip Kling 4.5 trọn cảnh, chỉ đưa mẫu nhân vật (câu lệnh `prompts/kich-ban/fin2-1fg-ai.md`). File này chỉ còn là LỊCH SỬ.

> Phiên Windows 17/12 bị ngắt giữa chừng (hết hạn mức tuần) → anh bảo "note lại hết, còn gì để Mac làm nốt, chỉ nó làm đầy đủ".
> Mọi thứ cần dùng ĐÃ Ở TRONG REPO (trước đó nằm ở ổ nháp PC `D:\tools\tmp\cbl-work\g2`, Mac không thấy → đã chép vào, xoá nháp).

## 0. Đọc trước khi làm (bắt buộc, theo CLAUDE.md)
1. CLAUDE.md, mục 🎬 đầu file (10 dòng "CHECK TRƯỚC KHI LÀM PHIM").
2. `prompts/CAU-LENH-CHINH.md` (cách vẽ key: GPT 2 lượt, THÂN ít nét, BỐI CẢNH giàu, 12–18 key RỘNG xen ZOOM).
3. MỞ ẢNH xem bằng mắt: `tools/anime2d/ref/fin2/key1g_tach_gpt.webp` (mẫu đạt anh duyệt), `key1ef_06.webp`, `key1ef_07.webp` (thế giới của phim), mẫu nhân vật `mau_giga.webp`, `mau_titan.webp`, `chill_xich_1g.webp`.
4. Kịch bản + câu lệnh clip 1F + 1G: `docs/notes/viec-do-17-12-kling-api.md` (mục cuối "Câu lệnh 1F + 1G").

## 1. Cảnh này là gì
Final Part 2, cảnh 1F + 1G (nối sau clip 1E Depressed triệu hồi Friend): Friend bắn 1 tia khổng lồ → Chill Guy bị xích ở cuối phố →
chiếc bốt đạp xuống, Gigachad chen vào chắn → cận mắt lạnh tanh → cắn tay → cột sét vàng nuốt anh ta → tay xương bóp nóc nhà, vòm xương sườn
mọc qua mái nhà, nửa mặt cơ nửa đầu lâu → Titan lộ toàn thân (nhà chỉ tới mắt cá) → gót xé đường → 2 lòng bàn tay đẩy ra → tia đập vào tay,
tia rách đôi sang 2 bên (key mẫu `key1g_tach_gpt.webp`) → Chill đứng giữa 2 gót chân, bình yên giữa địa ngục.
Titan (anh dặn): SIÊU khổng lồ, đỡ = HAI TAY đưa thẳng lên trước, tia tách đôi sang 2 bên, luôn bốc khói.

## 2. Đã làm 17/12 (Windows)
- Trước 17:08: 6 key 1G cũ (`key1g_01…06.webp`) + 3 key 2A (`key2a_01…03.webp`) vẽ theo luật cũ "nền trống". Anh chê 6 khung phẳng, nền đen trơn
  ("sao đơn giản thế", "quá lười") → luật sửa (CAU-LENH-CHINH mục ⚠️). 1G vẽ lại thành 18 key. **2A: chưa rõ anh đã duyệt hay chưa → HỎI anh.**
- LƯỢT 1 GPT 13 key 00–12 xong → `tools/anime2d/ref/fin2/1g_l1/1g_00…12.webp` (CHỈ là lượt 1, ⛔ không gửi anh xem).
- So GPT với Nano Banana 3 CÙNG câu lệnh (anh bảo "same prompt"), 3 key 07 · 08 · 12: GPT bám kịch bản + ít nét hơn (08 ra đúng vòm sườn,
  12 phối cảnh 2 bàn tay mạnh); Nano chỉ hơn ở 07 (xương trơ, cơ đang bò lên) nhưng nhà xám lệch tông, 08 vẽ cả người đứng (sai), 12 có xoáy hồng tím.
  **Anh chốt: DÙNG GPT** ("auke xài gpt đi"). Lượt Nano free trên fal: chưa đếm lại sau lần so này.
- Anh: **"cảnh biến thân 2 đang hơi fail cần làm lại cho gọn hơn"** → Claude HIỂU là key 08 (hàng 2 của bảng so sánh: vòm xương sườn, bên trái có mảng cơ đỏ
  to lù rối mắt) → đã viết lại câu lệnh 08 (chỉ cột sống + ~6 đôi sườn trơ, chưa có đầu / tay, khói 3–4 mảng lớn). **Chưa hỏi lại anh — lúc gửi bảng phải nói rõ "em hiểu là key 08", sai key thì làm key anh chỉ.**
- Claude soi thêm: key 10 (Titan lộ toàn thân) đứng GIỮA khung, nhìn thẳng, đối xứng, cứng = phạm luật key → viết lại câu lệnh (lệch về 2/3 trái, quay 3/4 sang phải).
- Chưa vẽ lượt 2 key nào. Chưa vẽ 13, 14, 15, 16, 18 (phiên bị ngắt giữa chừng).

## 3. Công cụ: `tools/anime2d/fin2_1g_keys.py` (1 file, chạy Mac + Windows)
Gồm đủ: mô tả nhân vật, 18 SHOT, câu lệnh lượt 1 (khớp từng chữ bản đã chạy 17/12), câu lệnh lượt 2 (theo CAU-LENH-CHINH mục B + C, sửa riêng từng key trong `FIX`).
```
python3 tools/anime2d/fin2_1g_keys.py a 08 10 13      # lượt 1 (vẽ mới, ghi đè out/fin2-1g/<k>-a.png)
python3 tools/anime2d/fin2_1g_keys.py b               # lượt 2 cho mọi key có lượt 1 → out/fin2-1g/<k>-b.png (thiếu -a.png thì lấy ref/fin2/1g_l1/)
python3 tools/anime2d/fin2_1g_keys.py sheet b         # bảng xem → out/review/titan/1g/sheet-b.jpg
python3 tools/anime2d/fin2_1g_keys.py print b 07      # in câu lệnh để soát
```
Ảnh đưa vào: lượt 1 = mẫu nhân vật + `key1ef_07` (thế giới) + `key1g_tach_gpt` (độ sạch nét); lượt 2 = ảnh lượt 1 + mẫu nhân vật.
Chạy 3 ảnh song song, ~1–2 phút / ảnh, $0 (gói ChatGPT qua Codex, `tools/x/gpt-image.sh`). Nháp ở `out/fin2-1g/` (gitignore).

## 4. MAC LÀM NỐT — theo thứ tự
1. Luật số 0: `git fetch origin` → `git pull --ff-only`.
2. Soát công cụ (Mac chưa từng làm phim trên máy — `docs/notes/luong-phim-blender.md` mục 2; việc này CHỈ cần 2 thứ dưới, chưa cần Blender):
   - `python3 -c "import PIL"` (thiếu: `pip3 install pillow`).
   - Codex: `command -v codex` (thiếu: `brew install codex`, rồi NHỜ ANH `codex login` bằng gói ChatGPT — không API key).
     Chạy thử 1 ảnh: `bash tools/x/gpt-image.sh "a red apple on a table, flat anime cel" /tmp/thu.png` → có ảnh là được, xoá `/tmp/thu.png`.
3. Lượt 1 còn thiếu (7 ảnh, ~5 phút): `python3 tools/anime2d/fin2_1g_keys.py a 08 10 13 14 15 16 18`.
4. Soi lượt 1 BẰNG MẮT từng khung: thừa nét? đúng form (Titan không da, 5 ngón, Chill đúng mẫu)? đúng màu (tia trắng + tím nhạt + viền đỏ máu, KHÔNG hồng sen)?
   góc máy có táo bạo không (⛔ đứng giữa nhìn thẳng)? Hỏng → sửa SHOT của key đó trong script rồi chạy lại `a <key>`.
5. Lượt 2 cả 18 key: `python3 tools/anime2d/fin2_1g_keys.py b` → `sheet b` → soi lại từng khung. Còn sai → lượt 3 CHỈ sửa đúng chỗ đó
   (câu B trong CAU-LENH-CHINH, ảnh vào = bản lượt 2 + mẫu nhân vật).
6. Gửi anh `out/review/titan/1g/sheet-b.jpg` (link + mở thư mục; ⛔ không gửi lượt 1). Kèm 3 câu: 08 đã làm lại theo ý "biến thân 2" (em hiểu là key 08, đúng không),
   10 làm lại vì đứng giữa, key nào còn yếu. Anh duyệt / chê từng key → sửa đúng key đó.
7. Anh duyệt xong: lưu bản chốt `tools/anime2d/ref/fin2/key1g2_<k>.webp` (webp chất lượng 88), xoá `1g_l1/` + `key1g_01…06.webp` cũ nếu anh đồng ý,
   commit + push. Anh khen / chê / gửi mẫu → thêm thẻ vào `meme-anime-lab/playbook/canh-key.json` NGAY (luật 🎬 số 10). Đẩy tab Studio (`meme-anime-lab/lab/studio.js`).
8. Sau key: clip HappyWan 10s TRỌN cảnh 1F + 1G (câu lệnh ở viec-do-17-12-kling-api.md, mục cuối). ⛔ HỎI anh + báo giá TRƯỚC, anh gật mới tạo, mỗi lần 1 clip.
   5 ảnh mẫu đều đã trong repo: `khung_cuoi_1e.webp` (khung cuối clip 1E, 854×480) · `mau_giga.webp` · `mau_titan.webp` · `chill_xich_1g.webp` · `key1g_tach.webp`
   (+ vài key mới chủ chốt anh chọn để "nắn" cảnh khó, cùng 1 clip, ⛔ không chẻ clip). Lượt free HappyWan: 480p + 10s, bấm trên web fal (trang Generate);
   khoá fal Mac `~/.config/chaos-battle-lab/fal-key.txt` (chưa biết Mac đã có chưa — không có thì nhờ anh; không in, không commit).
9. Dọn: xong xoá `out/fin2-1g/`; ảnh trong `out/review/titan/1g/` hẹn xoá `tools/x/don-review.js --hen titan`.
10. Xong hết → xoá dòng VIỆC DỞ 1F + 1G trong CLAUDE.md + sửa file này thành "ĐÃ LÀM".

## 5. Trạng thái 18 key (17/12 tối)
| Key | Nội dung | Lượt 1 | Lượt 2 |
|---|---|---|---|
| 00 | kiến nhìn: tia nuốt dãy nhà lao về máy, xe lật bay | ✅ | — |
| 01 | ZOOM bốt đạp xuống sát máy, mặt đường vỡ | ✅ | — |
| 02 | sau lưng Chill bị xích, Gigachad trượt tới chắn, bức tường tia | ✅ | — |
| 03 | ZOOM mắt Gigachad, tia phản chiếu trong tròng | ✅ | — |
| 04 | cận Gigachad đưa tay lên miệng (cắn tay) | ✅ | — |
| 05 | ZOOM nắm đấm, 3 nhánh sét vàng | ✅ | — |
| 06 | trên cao: cột sét vàng khổng lồ giáng xuống giữa phố | ✅ | — |
| 07 | ZOOM tay xương bóp nóc nhà, cơ bò lên | ✅ | — |
| 08 | vòm xương sườn trên phố | ⚠️ vẽ LẠI (anh: "biến thân 2 hơi fail") | — |
| 09 | ZOOM nửa mặt cơ nửa đầu lâu, mắt bật sáng | ✅ | — |
| 10 | Titan lộ toàn thân | ⚠️ vẽ LẠI (đứng giữa, cứng) | — |
| 11 | ZOOM gót xé đường | ✅ | — |
| 12 | 2 lòng bàn tay đẩy vào máy | ✅ | — |
| 13 | tia đập vào 2 tay, đĩa sáng ở lòng bàn tay | ❌ chưa | — |
| 14 | ZOOM sau 2 bàn tay, lưỡi sáng lọt khe ngón | ❌ chưa | — |
| 15 | ZOOM nửa dưới mặt Titan nhếch cười | ❌ chưa | — |
| 16 | ZOOM mắt Chill, phản chiếu bóng khổng lồ | ❌ chưa | — |
| 18 | Chill giữa 2 gót chân, 2 bên tia rách gầm qua | ❌ chưa | — |
| (mẫu) | tia rách đôi nhìn từ trên cao | ✅ ĐÃ DUYỆT `key1g_tach_gpt.webp` | — |

## 6. Video đã có của Final Part 2 (anh nhắc 17/12: "t bảo cho hết vào Meme Battles mà")
- Phiên Windows từng để clip mới trong `out/` → anh không thấy. ĐÃ CHUYỂN hết ra `Desktop/Meme Battles/`: `Final 2 - canh 1A … 1E.mp4` (1080p, dựng kiểu cũ),
  `Final 2 - canh 1E (AI HappyWan 480p).mp4`, `Final 2 - canh 1G (AI Kling 4 Flash thu).mp4`, `Final 2 - canh 2B (xem thu).mp4`, `canh 2 doan 1`, `canh laze (Kling nhap)`.
  Clip AI 16/12 (Kling qua vidIQ) vẫn ở kho video PC `D:\meme-anime-lab-videos\fin2-ai\`.
- ⛔ TỪ GIỜ: clip / đoạn phim nào vừa xuất hoặc vừa tạo bằng AI → chép NGAY ra `~/Desktop/Meme Battles/` tên `Final 2 - canh <X> (<ghi chú>).mp4` (phim để ngoài, không vào thư mục Lô), báo anh đường dẫn.

## 7. Chưa chắc → hỏi anh, không tự đoán
- "Cảnh biến thân 2" có đúng là key 08 không.
- 3 key 2A (`key2a_01…03`, cảnh nửa mặt tạm biệt) anh đã duyệt chưa, có phải vẽ lại theo luật nền giàu không.
