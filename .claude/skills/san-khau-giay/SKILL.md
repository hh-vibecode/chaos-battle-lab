---
name: san-khau-giay
description: SÂN KHẤU GIẤY TỐI — cách làm MỌI CẢNH KỂ CHUYỆN của phim (anh chốt 18/12/2026, thay kiểu slide và clip AI cho phần kể chuyện). Nhân vật = ảnh meme gốc cắt giấy có viền, diễn như rối trên sân khấu giấy nét mực gothic u ám, nhịp 1/2–1/3, dựng bằng code, không tốn tiền. Mỗi lore = 1 story riêng = 1 bộ sân riêng theo chủ đề lore đó. Dùng khi làm cảnh cốt truyện, hồi tưởng, lore, hoặc anh nói "sân khấu giấy", "kể chuyện", "diễn hoạt giấy", "dựng sân cho lore …". KHÔNG dùng cho combat (combat = Kling, skill kling-prompt).
---

# Sân khấu giấy tối

## Luật (lời anh 18/12)
1. **Meme giữ NGUYÊN BẢN**: lấy từ `assets/avatars/<meme>`, không nét anime. Thiếu dáng → GPT vẽ dáng mới TỪ ảnh gốc (chất ảnh chụp, đúng mặt); dáng mượn anime được, hình thì không. Không dùng `FIN_DP_CROUCH`.
2. **Mỗi lore = 1 story = 1 bộ sân riêng** theo chủ đề lore đó: khung + màn + trời vẽ riêng (Friend: sân nằm trong miệng nó, màn là hàm răng). Cảnh khác trong cùng lore dùng lại bộ đó, chỉ đổi lớp cảnh.
3. **Không khí**: giấy cũ, mực xước, gothic u ám, ngà / nâu / than + chút đỏ máu. Chỉ mượn không khí của dòng game sinh tồn nét mực; KHÔNG chép nhân vật, đồ vật, và không ghi tên game vào câu lệnh.
4. **Ngô nghê, đơn giản**: nhịp 1/3 cho nhân vật, 1/2 cho vật rơi / màn. Mỗi lúc 1 việc xảy ra. Không quầng sáng, vạch manga, rung máy, hạt bay. Máy đứng yên; muốn cận thì CẮT sang 1 cảnh giấy to hơn (ngoại lệ anh bảo 19/12: cuối 1B zoom vào 2 đứa trên mỏm đá, hàm `zoom` trong `canh_fin2_1b_giay.py`).
5. Không lồng giọng, không chữ — TRỪ câu dẫn chuyện chuyển tiếp anh bảo (19/12: 1A, 1B, 5A, cảnh kết 6E-0): giọng tiếng Anh Dota Voice + phụ đề, xem mục Giọng đọc. Tiếng = NHẠC HỘP NHẠC + gothic (anh 18/12; cảnh trận = bi tráng, vẫn hộp nhạc) + tiếng sân khấu: giấy sột, dây căng, gỗ cạch. Xem mục Nhạc.
6. Làm xong 1 cảnh → Lab + Desktop + chèn ảnh vào chat → **chờ anh duyệt** rồi mới sang cảnh sau.

## Cách làm 1 cảnh
1. **Đọc truyện gốc** trước khi nghĩ: lore đã đăng có code ở `docs/mau-phim/cine-*.js` (ai đứng đâu, đạo cụ gì, sự thật là gì).
2. **Bộ sân**: có rồi thì dùng lại (bảng dưới). Chưa có → vẽ 3 tấm bằng `tools/anime2d/giay_ve.sh`:
   `… <bộ>/khung "<khung mang hình chủ đề lore>" khung [ảnh meme]` · `… <bộ>/troi "The painted BACKDROP sheet: …" nen` · màn: `<bộ>/man` (1 nửa rèm đứng) hoặc `<bộ>/rang` (1 hàng ngang).
   Thêm 1 mục vào `BO` trong `tools/anime2d/giay.py`; số `o=` (ô mở) script in sẵn.
3. **Đồ vật**: xem `assets/img/giay/chung/` trước (phố, đất, gai, cây, mây, trăng, cột đèn), thiếu mới vẽ. Vật cần lộ thứ phía sau (cửa sổ) → bảo GPT khoét lỗ cho nền xanh hiện qua.
4. **Viết cảnh**: chép khuôn `tools/anime2d/canh_friend_bo_hoa.py` (1 bảng mốc `T`, 1 hàm `frame(f)`, 1 danh sách `CUES`).
5. **Soát** (~5s): `python3 tools/anime2d/soat_khung.py <module> out/review/giay/<tên>.jpg 20 60 …` rồi MỞ xem.
6. **Xuất** (~35s / 14s phim): `cd tools/anime2d && LUONG=4 python3 xuat_nhanh.py <module> ../../out/…/<tên>.mp4`.

## Hàm trong `giay.py`
| Hàm | Việc |
|---|---|
| `San('bộ').ve(f, dv, mo, toi_, sau)` | vẽ 1 khung; `dv(b)` nhân vật, `sau(b)` thứ nhô lên sau lớp đất, `mo` màn mở 0–1, `toi_` hạ đèn |
| `dat(b, im, cx, by, h, rot, sx, sy, vien, xa)` | đặt 1 miếng giấy, chân tại (cx, by); tự thêm viền ngà + bóng |
| `day(b, x0, y0, x1, y1)` | dây rối |
| `buoc(g, T, x0, x1)` | đi nhún kiểu rối → x, độ nhún, góc nghiêng |
| `tha(g, T, y0, y1)` | thả từ trên xuống bằng dây, nảy nhẹ |
| `lat(t, cũ, mới)` | lật giấy để đổi dáng (12 nhịp) |
| `SH, frame, TUA = nhanh(SH, frame)` | (anh 19/12) cảnh có GIỌNG ĐỌC nhanh thêm 15%, hình + giọng + phụ đề cùng tua; đặt cuối file, mốc khung vẫn viết theo nhịp gốc |
| `q(f, 3)` / `rung(f, seed, k)` | giữ nhịp 1/3 / nét tay xê dịch nhẹ |

## Bộ sân đã có
| Bộ | Lore | Khung · màn | Cảnh mẫu |
|---|---|---|---|
| `hoa` | Bông hoa của Flower Cat (3B) | 2 mèo gác cột, hoa héo · rèm đỏ rách | `canh_fin2_3b_giay.py` |
| `chien` | Trận cuối hai phe (1A, 1B) | giáo gãy, khiên mũ vỡ, vương miện nứt, 2 con quạ · màn cờ trận rách | `canh_fin2_1a_giay.py`, `canh_fin2_1b_giay.py` |
| `friend` | Friend đứng sau tất cả | thân Friend ôm sân, mắt liếc theo · hàm răng | (nền phố đổ nát + cây) |
| `friend_pho` | cùng bộ Friend, cảnh phố (bó hoa + cột điện = chân tướng của Depressed, NGAY SAU 3B) | như trên | `canh_friend_bo_hoa.py`, `canh_friend_cot_dien.py` |

## Nhạc
- **Tự phối** (không bản quyền, khớp hình từng phách): `tools/anime2d/nhac_hop.py` — hộp thiếc + đàn ống + dây trầm + trống + chuông. Nhịp 96: 1 phách = 15 khung, 1 ô = 60 khung → đặt mốc cảnh theo ô nhịp. Bài mới = thêm 1 hàm như `chien()`, dùng giai điệu hết bản quyền (đang dùng Dies Irae). Hộp nhạc phải nổi trên đàn ống / trống.
- **Có sẵn**: Kevin MacLeod, incompetech.com (miễn phí, BẮT BUỘC ghi nguồn trong mô tả video; danh mục `https://incompetech.com/music/royalty-free/pieces.json`, lọc chữ "Music Box" / "Celesta"). Đang gắn thử: 3B = Gone Beyond (từ 60s), đoạn bó hoa = Come Play with Me (từ 12s), cột điện nối tiếp từ 26s. Chọn đoạn bằng `clap-score.py --win 10 --hop 5`.

## Giọng đọc + phụ đề (anh 19/12)
- Chữ: tiếng Anh, 1–3 câu ngắn mỗi cảnh, gửi anh duyệt (kèm nghĩa) TRƯỚC khi tạo giọng. Giọng = **Dota Voice** trong My Voices của tài khoản MiniMax của anh (minimax.io/audio/text-to-speech, speech-2.8-hd, 1 chữ cái = 1 credit).
- Tạo 1 LƯỢT cho mọi câu, chèn `<#2#>` giữa các câu (giọng đều nhau) → tải WAV → `silencedetect=n=-40dB:d=0.35` ra mốc → cắt, +17 dB, lưu `tools/anime2d/giong/fin2_<số>.m4a`. Soát chữ bằng Whisper (`~/tools/clap-venv`, `openai/whisper-small.en`; bản base nghe nhầm "memes").
- Phiên VS Code không có công cụ Chrome → gọi `claude --chrome --allowedTools "mcp__claude-in-chrome__…" -p "…"`; extension không thấy tab anh mở sẵn, phải mở tab mới. Dặn rõ: chỉ bấm Generate 1 lần, không mua / nâng gói.
- Gắn: `SUBS, GIONG = doc_giong([(khung bắt đầu, số câu, 'chữ'[, khung tắt muộn nhất])]); CUES += GIONG; frame = phu_de(frame, SUBS)`. Phụ đề tự khớp độ dài câu, nhạc tự hạ lúc đọc (`a2d.mix`, cờ `giong`).

## Lỗi đã gặp
- Lật ngang Friend thì mắt vàng / hồng đổi bên, ngược với mắt trên khung → `doi_mat()` (cảnh cột điện).
- Dây mảnh bị `cat()` xén thành mẩu lơ lửng → `lien()` giữ phần dính liền thân (cảnh cột điện).
- Dây không chạm bàn tay: tính theo bề rộng THẬT của ảnh tay (`h × rộng / cao`), soát lúc nhân vật đứng yên lẫn lúc đi.
- Vật ở rìa sân bị tối (đèn sân khấu): nhân vật cận ở rìa → `toi(im, 1.3–1.5)`; đừng tăng đèn chung quá 1.02 (da Chill ngả vàng).
- Bụi gai trước sân che chân / vật rơi: chân nhân vật ≤ `H*.90`, vật nằm đất cao hơn một chút.
- Ảnh gốc bị cắt cụt (tai, mép ghế) lộ ra khi làm BÓNG ĐEN: nối thêm trên lớp bóng (`noi()` trong cảnh bó hoa).
- Điểm tay: tìm trong đúng vùng thân có tay, không lấy điểm trái nhất cả ảnh (từng dính hoa vào mũi Chill). Vật rơi thì đích phải thấp hơn điểm thả.
- Ảnh Friend dính viền xanh lá → `bo_vien_xanh(im)`.
- Con mắt / chi tiết động nằm trên khung: vẽ đè lên bản sao `San.khung` (mẫu `khung(dx, dy)`), không vẽ lại cả khung.
- `cat()` nhớ miếng giấy theo `id(im)`: KHÔNG đưa ảnh tạm (vừa xoay / resize trong hàm vẽ) vào `dat()`, sẽ ra nhầm hình của ảnh khác; cắt từ ảnh gốc trước rồi mới xoay (mẫu `giua()` trong `canh_fin2_1b_giay.py`).
- Hai phe ùa vào nhau: tính mép xa nhất của từng hàng, đừng để vượt qua giữa sân.
- Vẽ GPT báo "model is not supported": `gpt-image.sh` tự thử lại bằng `gpt-6-luna` (đổi bằng biến `CODEX_MODEL`).
- Script chạy nhiều luồng: đọc tham số lệnh trong `if __name__ == '__main__'`, không thì tiến trình con chết rồi tự bật lại mãi.

## Nối sang anime = CHỚP QUA LẠI (anh 19/12)
Đoạn giấy nào nối sang clip anime thì kết bằng `chop()` + `chop_tieng()` trong `giay.py`: khung giấy ↔ khung đầu clip anime, xen bản in 2 màu, 14–22 khung, kết đúng ở khung đầu clip. Ảnh khung đầu chép vào `tools/anime2d/ref/fin2/khung_dau_*.webp`. Mẫu: cuối `canh_fin2_1b_giay.py`, `canh_fin2_4a_giay.py`, `canh_fin2_4b_giay.py`.
Ký ức nhiều nhân vật (4B, anh 19/12): mỗi con 1 CẢNH ĐỘNG ~2s cài đủ tình tiết để hiểu ngay, máy quét ngang (`luot`) sang con kế; nhân vật KHÔNG mặc đồ akatsuki; vai phụ = bóng đen mặc đồ phù hợp, không mặt (`friend/bong-*`). Nối sang anime còn cách thứ 2: zoom thẳng vào con ngươi, cảnh sau mở ra bên trong (`mat()` trong `canh_fin2_4b_giay.py`). Gốc xúc tu phải giấu sau thân Friend; khói có đáy phẳng thì dùng `cum()`.

## KHUNG RỘNG lia ngang (anh 19/12, cảnh 5A)
Muốn thấy cả chiến trường: khung sân khấu phóng ra mép (chỉ còn viền), thế giới rộng ~2.4 màn, nhiều lớp trôi lệch nhau: `rong()` trong `canh_fin2_5a_giay.py`. Đồ dùng lại được: `chien/do-nat` (phế tích dài), `chien/xuc-tu` (xúc tu đen cắm đất), `chien/da-vun`, `chien/troi-tro`, `chien/khoi-cot`, `chien/ba-ngay` (biển 3 DAYS LATER), `lua()` (lửa giấy), `rach()` (xé đôi con rối).
