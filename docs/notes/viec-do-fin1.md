> ✅ (anh báo 30/11: đã làm hết) File này giờ chỉ là LỊCH SỬ — các mục ⏸️ / "chờ anh" bên dưới ĐÃ XONG, đừng báo lại.

# VIỆC DỞ — Final Part 1

## ✅ 23/11 tối — fin1c7 BẢN 4.1 (60.3s, 34 shot) — anh sửa đoạn giữa + aura Chill Guy + 47 meme — CHỜ ANH XEM
- Chi tiết lời anh + bảng nhịp: `prompts/kich-ban/fin1c7-v4.md` mục "ANH SỬA 23/11 tối". Đứt đôi → lộ Catvader sau lưng → linh cảm → Doge đấm vỡ trường lực → Catvader văng về cạnh Pain → phe thiện tới.
- film-lint + sfx-lint sạch (2 lưu ý im lặng có chủ ý: lặng trước cú đâm, màn đen sau BÙM). Shotlist `js/shots/fin1c7.json` sinh lại từ `window.__fin1c7SH`.
- Còn biết yếu: chưa nghe thật tiếng (đã đổi nhạc cho vừa độ dài file); aura Chill Guy là shader + lưỡi lửa code (chưa so mẫu nào); vạch linh cảm tự nghĩ kiểu anime (không có mẫu).
- VIỆC TIẾP anh giao: rà 3 trận Bat Cat (fin1f2) · Ninja (fin1f3) · Doge (fin1f1) xem cải thiện được gì — ĐỀ XUẤT trước, chưa tự sửa.
  ✅ 23/11 anh: "làm hết" + "tư thế 3 trận ổn, chỉ xử lý lại logic hình ảnh vs VFX" (KHÔNG đổi tư thế, KHÔNG dựng lại nền). ĐÃ LÀM:
     tiếng 3 trận sạch lint · hàm chung `K.toned` + `F.tone` trong cine-kit (nhân vật hoà cảnh) áp cả 3 trận (fin1f1 nightRed + cận băng tông ICY · fin1f2 nightRedDeep · fin1f3 nightCity) ·
     fin1f1: bóng chân bầu dục mềm, toà nhà bị xuyên nghiêng đổ chậm + mép gãy cháy + cột khói dày + tàn lửa, cận Doge trong băng có phản quang / sương giá / vết nứt lan ·
     fin1f2 + fin1f3: khung toàn kéo máy gần 20% (TIGHT, chỉ khi cả đầu + cuối shot là khung toàn). Video 3 trận xuất lại.
     CHƯA làm: mục 2 (nền 3D → 2D) — anh bảo không cần. Mục 6 bỏ (anh: tư thế ổn).
  (danh sách rà gốc bên dưới)
  1. Cả 3 trận CHƯA áp "nhân vật hoà cảnh" (bake/blend như fin1c7): meme dán phẳng, không bóng chân, sáng rực giữa cảnh đêm đỏ → đưa bake/blend vào cine-kit (K.blend) rồi áp, giữ nguyên dàn cảnh anh đã duyệt.
  2. fin1f2 (cầu treo) + fin1f3 (đại lộ) vẫn là THÀNH PHỐ 3D khối xám (kiểu anh chê ở cảnh kết bản 3), meme tí hon ở khung toàn → dựng lại nền theo lớp 2D (GPT vẽ tay + trời / mây code) như fin1f1 / fin1c7. Việc lớn, đổi hình anh đã duyệt.
  3. fin1f1: khung chết 23.5–27.5 (chỉ vệt tia + nhà, ~4s) · cận Doge 15.5–16.5 trên nền XANH PHẲNG không phải cảnh · 2 khung toàn meme tí hon (4.5, 10.5–11.5).
  4. fin1f2: đoạn khói xám 25.5–29.5 đục, meme bé · fin1f3: nhiều khung toàn meme ~30px.
  5. sfx-lint (luật mới hơn lúc dựng): fin1f1 14 lỗi (nhãn sai loại tiếng, chồng tiếng) · fin1f2 4 · fin1f3 5 (2 tiếng bắt đầu cùng lúc) — sửa nhanh.
  6. fin1f3 dùng 32 tư thế GPT vẽ lại Ninja / Berserk (anh dặn 13/11 "nhiều tư thế") — trái luật sau này "meme luôn ảnh gốc" → hỏi anh giữ hay đổi.

## ✅ 23/11 tối — ĐÃ DỰNG LẠI fin1c7 BẢN 4 (58s, 32 shot) — CHỜ ANH XEM video trong app
- Cách dựng mới = LỚP 2D kiểu anime (bỏ thành phố 3D + sàn lưới): 4 nền GPT vẽ tay cùng nét `assets/img/cine/FIN_C7_PL_{GROUND,LOW,HIGH,VAST}` (trời đã tách → trời + mây = CODE:
  tích vân cel 3 lớp trôi lệch, trần mây nhìn từ dưới khi ngước, đỏ rực từ trong, lỗ rách mép mềm) · meme ảnh gốc nướng hoà cảnh (light wrap, ánh hắt, mép đáy mờ) · nền cận cảnh làm mờ ·
  hậu kỳ khuếch tán sáng + hạt phim. Điểm gắn VFX đo bằng plate-grid (bảng `PT` đầu file).
- Lời anh trong lúc làm (đã làm): xác Gojo KHÔNG làm mờ đen nữa — để NẰM ĐÔI ở các cảnh sau (cắt dưới cằm, không qua mặt) · quỷ triệu hồi = 8 con MỚI `FIN_C7_DM_*`
  (thực thể: brute / imp / ghoul / knight / beast · linh hồn bán trong suốt: wraith / shade / winged), to nhỏ đa dạng, bỏ EG_SOUL của phần 1 · nhóm Akatsuki MẶC ÁO (FIN_AKA_*) ·
  Friend CỠ THÀNH PHỐ, trong khung toàn CHỈ thấy 1 phần (shot lơ lửng: mở ở chân + biển quỷ tí hon → máy ngước dọc thân tới mặt cười).
- Còn biết yếu: chưa nghe thật tiếng / nhạc (despair off 0.4 như bản 3) · cảnh Gojo đứt đôi 2 nửa vẫn là ảnh phẳng cắt thẳng.

## 🛠️ 23/11 — DỰNG LẠI CẢNH KẾT fin1c7 (bản 4) — KẾ HOẠCH CODE (đã làm xong, xem mục trên)
Kịch bản + mọi lời anh chốt: `prompts/kich-ban/fin1c7-v4.md` (đọc HẾT, nhất là 3 mục ✅ cuối file). Đã xong liên quan: fin1c4 kết ở nổ tím trên trời (Ver 704) · Chill Guy phụ đề (Ver 703).
1. **Ảnh = CHỈ ảnh gốc** (anh: "dùng nhiều form không nguyên bản từ Friend tới meme"): Gojo MEW_GOJO_IMG · Pain DP_PAIN_IMG · Buff Doge doge/rageAvatarUrl (luật Buff Doge) · mọi con khác avatarUrl.
   BỎ khỏi IMG: G1 G6 P1 PPUSH PKB PCR (MVD_*/FIN_*) · DBA · BANC (Banana dùng avatarUrl, không ảnh khóc) · VADER_S/VADER_F (Catvader avatarUrl, kiếm laze = code saber() gắn ở tay — đo toạ độ bằng tools/x/plate-grid.html) · FR_DIVE/FR_ROAR · SIM (không nổ).
   Rinnegan đo lại trên DP_PAIN_IMG đã K.prep: mắt (0.463,0.299) (0.702,0.268) (số của fin1c6 painEyes).
2. **Đoạn A mới**: mở = sau nổ tím (cuối fin1c4) → Pain THỞ DỐC (ảnh gốc rung theo nhịp thở, hạ thấp, khói, Rinnegan chập chờn) → ngẩng thấy Gojo lơ lửng trên cao TỤ 3 CẦU TÍM trên đầu (elemOrb màu tím, lớn dần, hút gió + đá) → B đâm lén (giữ). Bỏ T.hit…T.charge cũ (va, push vs Vô hạn, Xanh hút, Đỏ đấm, 2 toà MINE, "It's over, Pain.").
3. **Trời có MÂY THẬT** (code, 3D): lớp mây ở độ cao ~6000–9000, puff (tự sinh canvas mềm như puffImgs của cine-kit) đặt cố định theo hash, trôi theo t, đáy hắt ánh lửa; đoạn D đỏ dần từ trong. Vẽ trong F.under trước nhà, KHÔNG phủ xuống dưới đường chân trời.
4. **Friend**: xé lỗ tầng mây (puff quanh tâm lỗ bị đẩy ra, vòng mây bạt) → lao xuống (ảnh GỐC nghiêng chúi + vệt lửa ma sát + khói đuôi bằng code) → PHANH giữa trời, KHÔNG nổ / không vfx-boom / không SIM → LƠ LỬNG nhấp nhô ngay TRÊN ĐẦU PHE EVIL, cao trên khoảng không (đáy Friend ~y 2500+), CỰC TO: chỉ thấy 1 phần (thân tràn mép khung; cao ~H*120 = 14400 đơn vị ở khoảng cách ~10000). Gió ép xuống thổi rạp bụi / tro, bóng phủ bãi. Tiếng phanh = gió ép trầm, bỏ se_big_explode / kn_explode_crunch / se_quake ở T.land.
5. **Meme TO trong khung**: H=120, fov 46 → dist ≈ 283 cho meme cao 1/2 khung. Hầu hết shot trung / cận; khung toàn chỉ ở 25 (2 phe) + 24c (Friend lơ lửng).
6. Xong: film-lint + sfx-lint sạch · js/shots/fin1c7.json khớp · soát từng shot (film-check) · `tools/x/film-video.js fin1c7` · release (gồm video/films.json). Sửa luôn dur rạp phim game.js: fin1c4 61 → 54.

## 🆕 23/11 — anh CHÊ cảnh kết bản 3, LÀM LẠI TOÀN BỘ cách dựng: kịch bản `prompts/kich-ban/fin1c7-v4.md` (CHỜ ANH DUYỆT 3 câu hỏi cuối file). Friend xé mây → KHÔNG nổ → LƠ LỬNG, to ~40× meme; chỉ ảnh gốc; trời có mây thật; meme to trong khung.

## 🆕 21/11 tối — CẢNH KẾT BẢN 3 `fin1c7` (anh đổi cốt truyện) — ĐÃ DỰNG, CHỜ ANH XEM
Kịch bản + mọi lời anh chốt: `prompts/kich-ban/fin1c7-v3.md` (mục ✅ ANH CHỐT 1–8). 58.8s, 35 shot (`js/shots/fin1c7.json`), film-lint + sfx-lint cảnh này 0 lỗi.
- Gojo áp đảo → gom Hollow Purple lần 2 → Catvader đâm lén bằng kiếm laze từ sau → chém ngang → Gojo đứt đôi (nửa trên nằm ngang, tách 1 khe, cháy xém KHÔNG máu) → từ đó chỉ còn BÓNG (chính sách YouTube).
- Phe thiện 24 meme tiêu biểu (`GOOD`), góc cao màu lạnh tro rơi; phe Evil đông (binh đoàn quỷ ~1700 con). Chia đôi: Chill Guy đứng 1 mình + băng mắt Gojo bay trên đất (ảnh Chill Guy đút tay túi → không cầm được) / Pain + Catvader.
- Nhạc mới (cắt chỉ giữ đoạn dùng): `mus_imperial` (Imperial March, lúc Catvader lộ diện), `mus_sadness` (Sadness and Sorrow), `mus_despair` (Despair). Tải bằng yt-dlp bản macOS độc lập (bản pip trên Mac quá cũ — Python 3.9).
- Biết còn yếu: chưa nghe thật tiếng / nhạc (Claude không nghe được) · Chill Guy "nộ" mới là quầng tối đỏ (chưa làm lại khung Gon như c6) · nhịp 6 + 25 meme còn nhỏ trong khung toàn.

## 🎨 SỬA 20/11 (anh dặn): NHÂN VẬT HOÀ VÀO CẢNH cho mọi cảnh Final
Luật mới (CLAUDE.md mục Ảnh / VFX): không dán PNG thẳng lên nền. Áp vào các cảnh Final 1 (fin1c1–c5, fin1f1–f3, Chill Guy, cảnh kết):
thay chỗ vẽ meme (`spr` trong js/film-fin1f1.js / js/fin1-plate.js …) bằng cách dựng như `sprBlend` trong docs/mau-phim/film-megaband.js — bớt rực, multiply ánh môi trường,
tối dần về chân, ánh hắt mỏng phía nguồn sáng (bỏ viền glow lệch 4 hướng), mép mềm, bóng + sương chân bầu dục. Nên đưa `sprBlend` vào cine-kit (K.blend…) để mọi phim dùng chung.
✅ fin1c7 đã làm 21/11 (hàm `bake` / `blend` trong js/film-fin1c7.js: nướng sẵn ảnh 4 tông gần / giữa / xa / anh hùng + 3 cỡ 180 / 520 / gốc ≤1600px, mép đáy mờ, vẽ được hàng nghìn meme). ⏳ CÒN: fin1c1–c6, fin1f1–f3 chưa áp — nên đưa bake/blend vào cine-kit (K.blend) rồi thay K.sprite / W.actor ở từng cảnh, soát từng cảnh vì anh đã duyệt hình các cảnh đó.

## 🆕 YÊU CẦU 18/11 (anh gửi — làm THEO THỨ TỰ)
**① ✅ XONG 18/11 (Ver 659: js/vfx-boom.js + skill hoat-hoa-vfx + mẫu Anime Lab "Sample · Explosion + impact") — CHỜ ANH XEM mẫu rồi mới sang ② ③.** Gốc: LÀM SKILL / TOOL TRƯỚC hỗ trợ dựng animation như các video đã học, rồi **làm MẪU 1 VỤ NỔ + IMPACT 5s cho anh xem** (anh dặn "xử lý phần skill trước, xong làm mẫu vụ nổ impact 5s t xem thử"). Học từ:
- https://www.youtube.com/watch?v=aVvT_--q7Ow giây **21–26**: animation vụ nổ lớn rất tốt, bắt đầu từ TÂM lan ra xung quanh.
- https://youtube.com/shorts/-nOC-UgaLLw : thêm kiến thức về IMPACT.
- https://m.youtube.com/shorts/MYMWRdhF0l4 : cách làm animation MƯỢT hơn.
- Ảnh mẫu thiên thạch (Naruto Tengai Shinsei, khối đá khổng lồ xé mây rơi xuống) = cách Friend phải xuất hiện ở cảnh kết.
**② ✅ XONG 19/11 (Ver 672) — CHỜ ANH XEM.** Đã: bỏ nhạc/tiếng nền · tiếng khớp hình cho MỌI phim (K.SND_LEAD trong js/cine-kit.js: phát sớm đúng khoảng lặng đầu đo được, 41 tiếng) · mọi tiếng có độ dài (ngắt khi hết hình) · linh cảm = tim đập (bỏ ep3_shine) · né = dáng đứng + nghiêng (bỏ CGK) · khung nộ Gon làm lại SO SONG SONG với GIF (tools/x/compare.js) · Gojo/Pain đặc, chạm đất, bụi chân · Gojo nói "Nah, I'd win." (assets/audio/vo_gojo_nahidwin.mp3, myinstants nah-id-win-v1) + phụ đề · film-lint + sfx-lint sạch (chỉ còn lưu ý không nhạc — đúng ý anh).
  Gốc ② **② SỬA CẢNH CHILL GUY `fin1c6`** (anh chê "làm cẩn thận tí đi"):
- BỎ HẾT NHẠC NỀN (anh tự thêm). Sound phải KHỚP HÌNH: hết VFX / hành động là NGẮT tiếng (vd Bread Cat xoay xong chuyển cảnh mà tiếng còn kéo dài — sai). Nhiều sound bị CHẬM so với hình (Bat Cat cũng chậm) → kiểm khoảng LẶNG ĐẦU FILE tiếng, cắt cho đúng onset.
- Không dùng tiếng phi tiêu (shuriken) cho Chill Guy → dùng tiếng CĂNG THẲNG.
- Khung nộ: vẽ GIỐNG HẲN GIF Gon anh gửi (`D:/meme-anime-lab-videos/ref-gon/gon-angry.gif`), bản hiện tại "sơ sài".
- Gojo vs Pain lần đầu gặp mắt: meme bị XUYÊN THẤU (mờ), KHÔNG BÁM ĐẤT → phải đặc, chân chạm đất.
- Gojo xuất hiện phải NÓI ("Leave it to me" hay tương tự — phụ đề + giọng).
- Chill Guy NÉ: KHÔNG dùng tư thế đá / đấm (skill1) — né bình thường (ảnh đứng + chuyển động).
**③ ✅ DỰNG LẠI 21/11 trên Mac (kịch bản `prompts/kich-ban/fin1c7-v2.md`, 46.6s) — CHỜ ANH XEM.** Còn: so song song với 2 ảnh mẫu (Madara 0:54, thiên thạch 11:19 — chỉ có ở ổ D máy PC) bằng tools/x/compare.js. (Gốc: dừng 19/11 hỏi anh.) Khi làm: dựng theo ảnh mẫu D:meme-anime-lab-videos
ef-fin1-ending (Madara vs Liên minh 0:54, thiên thạch 11:19) và SO SONG SONG bằng tools/x/compare.js từng shot · tiếng Bread Cat xoay phải NGẮT khi chuyển cảnh · vụ nổ bánh mì có thể dùng mô phỏng Blender (tools/blender/boom_sim.py --pal …).
  **③ LÀM LẠI CẢNH KẾT `fin1c7`** ("như đấm vào mồm, quá lộn xộn, hiệu ứng xấu"):
- Bánh mì xoay → NỔ là TẤT CẢ meme đã phải xuất hiện (không rơi lắt nhắt). Gigachad + Chonky đứng ĐẰNG XA, chỉ to hơn ~10 lần meme thường.
- Sau đó mới triệu hồi (Ninja) — làm cho RA HỒN.
- Friend ĐÁP TỪ TRÊN TRỜI, XÉ MÂY bước ra như quả thiên thạch trong ảnh mẫu.
- Xử lý KỸ toàn cảnh, đẹp, không lộn xộn.

## 🧊 Blender — đề xuất nâng cấp (anh 19/11: "xem blender có thể nâng cấp đc cái gì request t xem thử") — CHỜ ANH CHỌN
(xem danh sách trong tin nhắn 19/11; chi tiết luồng: docs/notes/luong-phim-blender.md)

## ⏸️ TRẠNG THÁI 17/11 tối (anh dừng vì hết token — LÀM TIẾP từ đây)
✅ ĐÃ LÀM LẠI cả 2 cảnh, đã đẩy main:
- Ver 654–655 `js/film-fin1c6.js` Chill Guy (27.6s): thành phố 3D Fin1City nối tiếp (đổ nát, khói, lửa) · máy tĩnh, trục Chill Guy/Gojo TRÁI – Pain PHẢI · meme form gốc (MEW_GOJO_IMG, DP_PAIN_IMG mờ mép dưới, avatar Chill Guy / Banana) ·
  vật rơi nằm lại · tràng chớp impact (học 3 video) · NỘ KIỂU GON (GIF `D:/meme-anime-lab-videos/ref-gon/gon-angry.gif`: bóng đen, 2 mắt trắng tròn — mắt avatar ở (0.54,0.18) (0.673,0.18), tia trắng bám viền) → bùng + chữ đỏ → NGẮT sang Gojo đã đứng chắn → gật đầu → rời đi → Gojo – Pain thủ thế → Bat Cat.
- Ver 656 `js/film-fin1c7.js` cảnh kết (39.5s): bãi đổ nát mênh mông (Fin1City rows:1 near:13000 + đá vụn) · Bread Cat BC_SPIN trên trời → sao 4 cánh → cổng · biển meme ~900 con (hàng đầu meme quan trọng) · Gigachad + Chonky khổng lồ ·
  ấn triệu hồi mặt đất + binh đoàn hồn quỷ + Evil Gary + Catvader · Pain giơ mảnh vỡ · Friend pixel to cỡ thiên thạch · chia đôi (panels) · TBC Christmas 2026 · nhạc Portals canh chỗ bùng lúc cổng mở.
👉 VIỆC TIẾP: CHỜ ANH XEM 2 cảnh rồi góp ý. Chưa làm: áp "tràng chớp impact" vào các trận đã duyệt (anh bảo "chưa cần").
Điểm yếu đã biết (đã báo anh): Chill Guy chỉ 2 ảnh gốc → né / nhảy / gật là chuyển động code · Friend avatar 135px → phóng to thành khối pixel (có ảnh nét hơn thì thay) · tiếng chưa nghe thật.
Công cụ: film-check.js tự bật / tắt trình duyệt (dùng nó để chụp). Tự bật serve.js / cdp --launch thì ghi output ra FILE (không pipe grep — treo), xong `--stop` ngay.

---
(Lịch sử bên dưới — lời anh chê 16/11 và ghi chú cũ, giữ để tham khảo. Kịch bản đã duyệt: `prompts/kich-ban/fin1-chillguy-ending.md` mục "ANH CHỐT".)

## 0. ✅ (17/11 XONG) HỌC 3 VIDEO NGẮN về IMPACT EFFECT + NHỊP GIAO TRANH — kết quả đếm khung ở skill `edit-video` mục 8 ("ĐẾM KHUNG 3 VIDEO MẪU"). Còn: ÁP vào code (tràng chớp thay impact3) khi làm lại các cảnh.
| link | tiêu đề | dài |
|---|---|---|
| https://www.youtube.com/watch?v=CtO_XE2Nrho | [ IMPACT FRAMES ] — ian zhang | 20s |
| https://www.youtube.com/watch?v=ian6Ui6YQW4 | Energy Blast Animation Test — Golden Gecko | 28s |
| https://www.youtube.com/watch?v=XWLX25o650c | IMPACT FRAME X EXPLOSION PRACTICE (Flipaclip) — Animaniac | 16s |
- Video ngắn (16–28s) → xem TRỌN, không cần hỏi mốc. Cách làm: tải `D:\tools\yt-dlp\yt-dlp.exe -f "18/b[ext=mp4][height<=720]" -o "D:\meme-anime-lab-videos\yt-<id>.%(ext)s" <link>` → chép vào `tools/x/_ref/` →
  chụp 30 khung/giây đúng đoạn có impact bằng `tools/x/video-frames.html?src=tools/x/_ref/<file>&a=..&b=..&fps=30&w=200&cols=15&rate=0.3` (cdp, cổng 9455; serve.js 8765 đã tua được) → ĐẾM KHUNG từng pha.
- Ghi lại: số khung mỗi pha (tích tụ → loé → impact → nổ → hạ sáng), màu impact (trắng–đen / màu), kiểu nét toả, cách nổ (khối cầu / vòng / khói), độ dài nhịp nhanh – chậm, chỗ khựng.
- Kết quả → bổ sung skill `edit-video` mục 8 (thêm hàm vào `K.edit` / `fin1-plate.js` nếu cần) rồi ÁP vào các cảnh làm lại (Chill Guy, kết Part 1).

## ⚠️ Anh chê cách làm (16/11): "m cứ làm nhanh xong toàn làm sai" → XỬ LÝ KỸ
- Đừng dựng vội cả cảnh rồi báo. Làm từng shot, chụp soát kỹ từng shot (hướng mặt, cỡ, đè nhau, nối cảnh) rồi mới sang shot sau.
- Đọc kỹ lời anh, đối chiếu từng ý trước khi báo xong.

## 1. Cảnh Chill Guy `fin1c6` — anh chê 16/11, làm lại
- ❌ Hướng mặt quay ngược xuôi tùm lum, không theo thứ tự. → Giữ TRỤC: Chill Guy TRÁI, Pain PHẢI (Gojo chen giữa).
  Dùng `Fin1Fight.actor(F,{key,dir,look,...})` để tự lật mặt theo đối thủ so với hướng ngang máy (dir: ảnh vốn quay mặt bên nào: −1 trái · 1 phải · 0 chính diện).
  Chill Guy avatar + skill1 quay mặt TRÁI (dir −1). Banana, Gojo, Pain chính diện (dir 0).
- ❌ "ai mượn m vẽ nền": PHẢI NỐI TIẾP THÀNH PHỐ BỊ PHÁ của các cảnh trước → dùng `Fin1City({seed:3})` + `CITY.TH_NIGHT` (đúng đại lộ của fin1f3 Ninja vs Berserk), máy TĨNH mỗi shot (kiểu shot trong js/film-fin1f3.js dòng ~82–97: tx/ty/tz/dist/yaw/pitch).
  Bỏ nền GPT `FIN_C6_BG_STREET.jpg`. Vật tương tác (toà nhà nghiêng, xe, cột đèn, mảng tường, nửa toà nhà — `FIN_C6_OBJS.png`, toạ độ trong `OB` của film-fin1c6.js) đặt vào THẾ GIỚI 3D (chiếu điểm thế giới → vẽ vùng atlas theo P.s, xếp lớp theo độ sâu), không dán màn hình.
  Toà nhà sập thật: `Fin1City({collapse:[{x,z,t,r}]})`. Khói / bụi / mảnh: `K.smoke` / `K.debris` / `K.sparks` (thế giới).
- ❌ "các meme dùng form nguyên bản": Gojo = `assets/img/mewingcat/MEW_GOJO_IMG.webp` (bán thân), Pain = `assets/img/depressedcat/DP_PAIN_IMG.webp` (bán thân, lơ lửng — mép dưới chìm vào khói / hào quang, không lộ mép cắt).
  KHÔNG dùng ảnh GPT vẽ lại (FIN_G6/G9/P6/P9/MVD_PAIN_PUSH) trong cảnh này. Chill Guy: `avatars/chillguy/avatarUrl` + `skill1AvatarUrl`. Banana: avatar + attackAvatarUrl (khóc).
- ❌ Chill Guy nổi nộ xong → Gojo ra CHẮN LUÔN, KHÔNG có pha lao vào nữa.
- ❌ Cuối cảnh: Gojo và Pain THỦ THẾ CHUẨN BỊ GIAO TRANH rồi mới cắt sang trận Bat Cat (fin1f2).
- Giữ: mạch kịch bản A1–A14 (cứu Banana, linh cảm, né xe, Pain bắn đồ, nửa toà nhà đập trúng, nộ đỏ "I'M NOT CHILL ANYMORE").

## 2. Cảnh kết `fin1c7` — anh chê 16/11: "k chịu được, k đc 1 cái gì"
- ❌ Khung cảnh BÉ (máy quá xa, meme tí hon) · nhân vật QUAY NGƯỢC XUÔI, ĐÈ LÊN NHAU · trông HỖN LOẠN, chán kinh khủng.
- Anh sẽ gửi LINK cảnh giao tranh đông (2 phe tụ quân) để tham khảo → CHỜ LINK, hỏi anh mốc phút, học bố cục / góc máy / cách xếp quân trước khi dựng lại.
- 🖼️ (16/11 tối) ANH GỬI 2 ẢNH MẪU (Naruto Shippuden — Madara vs Liên minh Ninja, video 16:46; ảnh lưu ở `D:\meme-anime-lab-videos\ref-fin1-ending\`):
  · `madara-vs-lien-minh-0m54.png` (0:54): 2 thủ lĩnh đứng QUAY LƯNG về máy ở tiền cảnh 2 bên (to, rõ), nhìn xuống 1 BIỂN QUÂN hàng nghìn người phủ kín cả thung lũng tới tận chân trời, giữa các cột đá — đó là cỡ đông quân anh muốn.
  · `thien-thach-11m19.png` (11:19): góc giun nhìn lên 1 THIÊN THẠCH khổng lồ choán nửa khung trời trên thung lũng → FRIEND ÍT NHẤT PHẢI TO CỠ ĐÓ (che trời thật, không phải con mèo đứng sau lưng quân).
  · Anh: "bối cảnh nó phải TO HƠN, TO HƠN…" → cảnh kết phải ở QUY MÔ CHIẾN TRANH: thành phố đổ nát rất rộng tới chân trời, mỗi phe là BIỂN meme (lặp nhiều lần các meme, nhỏ dần theo độ sâu, xếp thành khối dày), thủ lĩnh to ở tiền cảnh (qua vai / sau lưng nhìn ra biển quân).
  · Còn thiếu: link video gốc (để chụp thêm các mốc giao tranh đông) — hỏi anh link + mốc phút nếu cần thêm.
- Hướng sửa (chưa làm): xếp quân theo HÀNG / KHỐI rõ ràng (không rải ngẫu nhiên chồng nhau), mọi meme 1 phe cùng quay về phía phe kia; nhiều góc gần (cận thủ lĩnh, trung cảnh hàng quân, góc giun quân khổng lồ) thay vì 1 khung toàn tí hon;
  cũng nối tiếp THÀNH PHỐ BỊ PHÁ của tập (Fin1City / thành phố fin1c4 sau Shinra), bỏ nền GPT `FIN_C7_BG_CITYWIDE.jpg`.
- Giữ ý đã duyệt: Bread Cat trên trời xoay như game → cổng đa vũ trụ · đổ bộ (hàng đầu = meme đang giao tranh, hàng sau = Adolf, Stalin, Duolingo, Violin Bee…; không Catvader / Grumpy / godly / phe ác; không Evil Larry) ·
  Chonky + Gigachad khổng lồ, Buff Doge ×3 · Ninja ấn triệu hồi → Evil Gary + Catvader + binh đoàn ác quỷ · Pain giơ mảnh vỡ → Friend quay lại che trời · chia đôi màn hình → BÙM → To be continued / Christmas 2026 · nhạc "Portals" (`assets/audio/mus_portals.m4a`, đã canh chỗ bùng).
- Friend: ảnh avatar chỉ 135px (pixel) → cần ảnh Friend nét hơn (hỏi anh) hoặc vẽ bằng `pixel:true` cỡ vừa phải.

## Ghi chú kỹ thuật đã có
- `js/fin1-plate.js` = bộ vẽ 2D dùng chung (bg, spr, obj, streak, zap, star4, impact3, runner) — vẫn dùng được cho lớp hiệu ứng màn hình, nhưng nhân vật / vật nên vào thế giới 3D thành phố để nối cảnh.
- `tools/x/serve.js` đã hỗ trợ tua video (Range) → chụp khung video mẫu tham khảo nhanh (`tools/x/video-frames.html`).
- Tải video mẫu: `D:\tools\yt-dlp\yt-dlp.exe -f "18/b[ext=mp4][height<=720]"` (không cắt đoạn được vì máy không có ffmpeg) → chép vào `tools/x/_ref/`.

## ⚡ 23/11 tối — fin1f3 thêm 4s ĐỐI KHÁNG SIÊU TỐC (Ver 709) — chi tiết `prompts/kich-ban/fin1f3-v3.md` mục ANH CHỐT. CÒN: làm mượt các pha đấu kiếm trước đó (anh dặn).
- Lỗi đã gặp: video-frames.html treo nếu mốc b > độ dài video (callback khung ngừng khi video hết) → đặt b < duration.
- ✅ 23/11 khuya (Ver 710) anh: "mượt = nhân vật không chìm vào nền, nền trận Ninja hơi phức tạp" + "chuyển động hợp lý hơn, nhất là cảnh hất văng vào tường":
  nền đại lộ thêm SƯƠNG GẦN (Fin1City fog0 / fogR / fogMax — tuỳ chọn mới, mặc định không đổi) → nhà + cửa sổ dịu, nhân vật nổi · tông nightCity nhẹ tay hơn + viền sáng rõ hơn ·
  cảnh văng vào kính: CẮT sang góc tĩnh chéo trước cửa hàng (không lùi máy), loé đúng khung đập, kính vỡ răng cưa bám khung (không biến mất), mảnh TAM GIÁC trong suốt rơi nhanh nằm trên đất
  (K.debris thêm grav / tri / edge). ⏳ CÒN: soát chuyển động các pha khác — xin anh chỉ mốc giây pha nào còn vô lý (rẻ hơn em dò cả phim).
