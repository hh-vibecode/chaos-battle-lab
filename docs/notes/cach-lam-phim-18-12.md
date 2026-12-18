# CÁCH LÀM PHIM AI — CHỐT 18/12 (anh: cảnh 1G-c1 "ok hơn đó, note lại hết cách làm")

Thay cách 17/12 (chia đoạn 2–3s, khoá ảnh đầu + ảnh cuối): anh chê "trông chán đời, bị giới hạn, phải nắn từ khung đầu sang khung cuối" → đã clear hết 1G.
Mẫu đạt: `tools/anime2d/fin2_1fg/mau-cau-1g-c1.txt` (câu lệnh) + ảnh đầu `tools/anime2d/fin2_1fg` (key n10) → clip 1G-c1 10s.

## 1. Nguyên tắc
1. **Mỗi lần tạo Kling 4.5 dài 8–10s, CHỈ nạp ẢNH ĐẦU, KHÔNG ảnh cuối** → Kling tự diễn: tự cắt cảnh, đẩy máy, impact frame, hiệu ứng. Đây là chỗ khác biệt lớn nhất.
2. **Câu lệnh TẢ THẬT CHI TIẾT** (anh: "phải bảo GPT mô tả thật chi tiết mới chuẩn được"): viết theo 4 KHỐI cố định (mục 2): GLOBAL VISUAL DIRECTION → CHARACTER LOCK → TIMESTAMPED CHOREOGRAPHY (mốc giây, mỗi nhịp 1 đòn + 1 chuyển động máy, "hard cut" giữa các cảnh) → SOUND & EXCLUSION.
3. **Bắt đầu từ khung đầu, nối bằng khung cuối:** lần tạo sau lấy KHUNG CUỐI clip trước làm ảnh đầu (`tools/x/kling.js --noi-tu <clip trước>`: tự chọn khung nét + phóng Real-ESRGAN) — NẾU khung đó chuẩn. Không chuẩn (mờ, sai mặt, nhân vật mới chưa có) → vẽ khung đầu mới bằng GPT.
4. **Ảnh đầu phải có ĐỦ nhân vật / dạng nhân vật xuất hiện trong lần tạo đó.** Nhân vật mới hoặc DẠNG MỚI (biến thân xương → cơ → da) = lần tạo mới với ảnh đầu có sẵn dạng đó — không thì Kling tự bịa (lỗi 1G 17/12).
4b. **(anh 18/12 tối) ẢNH NẠP VÀO PHẢI THỂ HIỆN RÕ STYLE ART + CÁC NHÂN VẬT MUỐN KLING BÁM THEO:** nhìn ảnh đầu là thấy đúng nét vẽ phim (mực đậm, mảng phẳng, bảng màu) VÀ thấy rõ mặt / dáng / màu của từng nhân vật trong lần tạo đó (không chỉ thấy lưng, bóng đen, góc khuất, hay bé xíu mờ). Ảnh đầu không đạt → vẽ ảnh đầu mới bằng GPT, không nạp đại.
4c. **(anh 18/12 tối) MỖI CẢNH XUYÊN SUỐT CHỈ TẬP TRUNG 2 NHÂN VẬT** để tránh lỗi: 1 lần tạo tối đa 2 nhân vật chính (hiệu ứng như tia / sét không tính, nhân vật thứ 3 chỉ được là bóng rất xa hoặc không có). Cần nhân vật thứ 3 → tách sang lần tạo khác.
4d. **(anh 18/12 tối) PHA CHỈ CÓ 2 NHÂN VẬT THÌ LÀM LIỀN 1 CLIP, KHÔNG TÁCH** (vd 1F: Friend bắn tia → quét phố → lao về phía Chill = 1 clip 10s).
4e. **(anh 18/12 tối) CHIÊU BẮN TIA / BẮN XA: ảnh cuối = MỤC TIÊU đứng nhìn về phía tia tới, KHÔNG vẽ tia trong ảnh** (vẽ rõ tia lao về phía nó thì AI khó ra). Câu lệnh chỉ nói tia bắn về phía nó + ánh sáng hắt từ phía đó; thân tia để ngoài khung. Đây là trường hợp anh CHO dùng ảnh đầu + ảnh cuối.
4f. **(anh 18/12 tối) BIẾN THÂN KIỂU "TITAN"** (mẫu GIF anh gửi, tách 16 khung ở `out/review/f2-1g-4khoi/aot/`): bắt đầu từ NGƯỜI CỠ THẬT rõ mặt → loé trắng → trong ánh vàng chói, sợi xương mảnh + gân đỏ bắn ra mọi hướng như cáp xoắn, sọ + cột sống to dần ráp quanh người, người biến vào gáy → bộ xương phình to LAO VỀ PHÍA MÁY, tay xương vươn qua ống kính, cơ đan theo xương từ lõi ra → vòm hơi nước + sóng xung kích nhìn từ xa → cơ / da phủ → đẩy máy vào mặt, kết cận mắt. Ảnh đầu phải là người nhỏ (không lấy bộ xương to).
5. **LÀM TỪNG CÁI MỘT:** tạo 1 lần → soát khung → Desktop + Lab → BÁO ANH, anh OK mới làm lần sau (anh 18/12 "làm từng cái 1, t ok m được làm tiếp").
6. Xong cả cảnh → ghép full (`tools/anime2d/fin2_1fg/ghep.py`) → Desktop + Lab → xoá clip lẻ trên Desktop.

## 1b. Anh nói thêm 18/12 (làm theo đúng thế)
- "Các cảnh xử lý TỪNG PHẦN thôi" — mỗi lần tạo 1 phần, không dồn.
- "Xong cái nào t OK lại lấy KHUNG CUỐI CÓ NHÂN VẬT làm tiếp" — khung cuối hay là trắng xoá / khói → chọn khung gần cuối CÒN THẤY nhân vật: `kling.js --noi-tu <clip> --noi-tai <giây>` (lấy khung nét nhất quanh giây đó, in giây cắt clip trước để ghép khớp).
- "Hoặc là cảnh mới thì lấy khung đầu tự vẽ ra" — sang cảnh mới / góc mới / dạng mới → vẽ khung đầu bằng GPT.

## 2. Khuôn câu lệnh — 4 KHỐI CỐ ĐỊNH (chỉnh 18/12 tối theo công thức "Timestamped Action Script" anh gửi; tiếng Anh gửi Kling; KHÔNG tên nhân vật / phim / meme / studio nổi tiếng — fal chặn 422)
Nguồn: ảnh chụp "Thông tin tổng quan do AI tạo" anh gửi 18/12 (GPT-6.3 Astra viết câu lệnh cho Kling 4.5; trích từ bài Facebook / OrcaRouter / DomoAI — chưa kiểm chứng độc lập). Claude đóng vai "GPT viết câu lệnh đạo diễn" đó.
Bổ sung cùng tối (ảnh chụp lần 2, form 5 khối [STYLE & VISUAL] · [CHARACTERS & ENVIRONMENT] · [CAMERA & CONTINUITY] · [TIMELINE SEQUENCE] · [AUDIO & SFX] + mẹo chống "ảo"): đã gộp vào khuôn dưới — thêm dòng ENVIRONMENT, dòng CAMERA & CONTINUITY, từ khoá vật lý, cung 4 pha của 1 phần.
Khác khuôn 1G-c1 cũ: (a) CHARACTER LOCK lên ĐẦU thay vì cuối, + nhắc lại ngắn trong cảnh có nhân vật đó; (b) mỗi nhịp đúng 1 đòn / va chạm + 1 chuyển động máy; (c) thêm khối SOUND & EXCLUSION ở cuối (trước đây không có → Kling tự chọn tiếng, có khi chèn nhạc); (d) tả BỐI CẢNH cố định + luật máy chung + từ khoá vật lý.

```
[GLOBAL VISUAL DIRECTION]
@image_1 is the first frame. One continuous <N>-second 2D hand-drawn Japanese TV action anime sequence with hard cuts, <tense / powerful…>, 16:9.
LOOK: bold black ink outlines, flat cel shading with hard two-tone shadows, big solid black masses, effects drawn as flat graphic shapes with ink outlines, smear frames and speed lines on fast moves, sakuga-style choreography. Palette: <bảng màu phim>; <màu nhấn hiệu ứng duy nhất>.
LIGHT: <nguồn sáng chính + hướng, giữ trong MỌI cảnh>.
MOTION: weighty impacts with real inertia — an anticipation frame (wind-up) before every hit, follow-through after it, a short hit-stop on contact, gravity pulls debris down, dust and debris dispersion on every impact; normal real-time speed, slight slow-motion only on the decisive hit.
CAMERA & CONTINUITY: the camera is always moving; handheld shake on impact, whip pans or hard cuts between beats, orbit around the fighters during exchanges; no morphing, characters keep the same design in every shot.
SCREEN DIRECTION: <bản đồ: ai ở đâu (bắc = trái màn hình khi cảnh ngang), tia / di chuyển đi hướng nào>.

[CHARACTER LOCK] (copy exactly from @image_1, never redesign them, same face and outfit in every shot)
- <TÊN GỌI CỐ ĐỊNH, vd "the muscular man">: <dáng, mặt, tóc, màu, quần áo, vũ khí, đặc điểm; trạng thái suốt cảnh>
- <nhân vật B …>
Only these characters. <ai ở xa / không xuất hiện>
ENVIRONMENT: <bối cảnh cố định cả clip: nơi chốn, đồ vật lớn làm thước đo, thời tiết, giờ; thứ gì vỡ / nứt được>.
EFFECT: <tia / sét / hào quang: màu, hình, cỡ>. <màu cấm, vd Never pink, never blue>.

[TIMESTAMPED CHOREOGRAPHY]
0.0–2.0s: exactly the camera of @image_1 — <tả lại khung đầu>. ACTION: <1 hành động / 1 va chạm>. CAMERA: <1 chuyển động máy>.
2.0–4.0s: hard cut, <cỡ cảnh + góc>. ACTION: <the muscular man (same face, short dark beard)> <…>. CAMERA: <…>. FX: <hiệu ứng + ánh sáng>.
…  (cộng đủ N giây; cú lớn: "one inverted black-and-white impact frame", "shockwave ring", "camera shake")

[SOUND & EXCLUSION]
SOUND: <tiếng theo cảnh, vd heavy boot stomp and asphalt crack at 1.8s, howling pressure wind, deep thunder crack on the lightning>. Sound effects only. No music, no voice, no dialogue, no singing.
EXCLUDE: no 3D render, no photoreal texture, no text, no subtitles, no extra characters, no face change.
```
Luật viết từng khối:
- **GLOBAL** = thứ đúng cho CẢ clip (nét, bảng màu, ánh sáng, chất chuyển động, bản đồ). Không tả hành động ở đây.
- **CHARACTER LOCK** đặt TRƯỚC kịch bản; mỗi nhân vật 1 TÊN GỌI CỐ ĐỊNH dùng y hệt trong mọi cảnh (không lúc "the man" lúc "the fighter"). Cảnh CẬN MẶT / đánh nhanh → nhắc lại 2–3 đặc điểm nhận diện ngay trong dòng cảnh đó (chữa lỗi mặt trôi 1G-c1 giây 5–7 — vẫn kèm luật ảnh đầu ở mục 3).
- **CHOREOGRAPHY**: mỗi nhịp = 1 đòn / 1 va chạm + 1 chuyển động máy, ghi tách ACTION / CAMERA / FX. Nhồi 2 hành động vào 1 nhịp → Kling bỏ bớt hoặc trộn. Nhịp combat 1.5–3s (1G-c1 nhịp 1.5–2s vẫn ra đúng), nhịp lộ diện / giữ hậu quả tới 5s; không nhịp nào < 1.5s.
- **SOUND & EXCLUSION**: Kling 4.5 tự tạo tiếng stereo đi kèm và mình GIỮ tiếng clip (mục CLAUDE.md 🎬-7) → khối này chính là chỗ điều khiển tiếng phim: kể tiếng đúng chất từng cú (luật "mỗi cú 1 tiếng đúng chất"), LUÔN "No music, no voice, no dialogue" (không lồng giọng; nhạc anh tự lồng). Loại trừ chỉ vài từ khoá ngắn ở cuối — thân câu lệnh vẫn TẢ CÁI MUỐN THẤY (fal không có ô câu lệnh phủ định riêng).
- ⛔🔊 (anh 18/12 tối, nhắc: "bảo nó không xài nhạc nền, lồng tiếng effect thôi" · "nhớ lấy sound nó nhé, sound m ghép chán lắm") MỌI câu lệnh Kling PHẢI kết khối SOUND bằng: **"Sound effects only. No background music, no music, no voice, no dialogue, no singing."** → TIẾNG PHIM = tiếng hiệu ứng KLING TỰ TẠO trong clip; lúc ghép chỉ cắt + nối tiếng theo từng clip, KHÔNG lồng SFX / nhạc của mình đè lên.
- **Cung 4 pha của 1 phần** (form mẫu, dùng làm khung khi chia nhịp, không bắt buộc đủ 4): ① mở đầu / tiếp cận (toàn hoặc trung cảnh, cho biết ai ở đâu) → ② trao đòn (chuỗi đấm / đỡ / né / phản, máy xoay quanh) → ③ cao trào (tụ lực, cú quyết định, môi trường vỡ, chậm nhẹ lúc chạm) → ④ hậu chấn (bị đẩy lùi, khói bụi tan, giữ đúng tạo hình). Khớp luật cũ "co lại → lặng → bùng → đứng nhìn hậu quả".
- **Mẹo chống "ảo" trong form mẫu, đối chiếu cách mình:** nháp 480p trước = mình đã làm (lên 4K bằng Real-ESRGAN, không nâng 1080p trên fal). "Chia đoạn 5–15s + khoá First + Last Frame để giữ mặt" = cách anh ĐÃ BỎ 18/12 ("chán đời, phải nắn") → KHÔNG dùng; chỉ khi một phần bị trôi mặt nặng mới HỎI anh có thử thêm khung cuối cho riêng phần đó không. "Astra sửa khung hỏng sau khi render" = GPT sửa ảnh đầu / khung nối, đúng luồng mình.
- **GIỚI HẠN THẬT = ~5000 KÝ TỰ** (fal; `kling.js` chặn 5000) — con số 16.000 token là trên nền tảng Kling / Higgsfield, KHÔNG áp cho fal. Phần chung (GLOBAL + LOCK + SOUND) viết NÉN (~2000 ký tự), dồn chữ cho kịch bản: mỗi nhịp 300–400 ký tự (bố cục tiền / trung / hậu cảnh, lấy đà → ra đòn → kết, hiệu ứng, máy). Nhịp chỉ 1 dòng ngắn = sơ sài (anh chê 18/12 tối). Mẫu: `tools/anime2d/fin2_1fg/kehoach_1g_v2.py` (tự báo số ký tự + % kịch bản, chặn > 4950).
- Độ dài: Kling 4.5 làm được tới 45s / lần, câu lệnh dài tới ~16.000 token → câu lệnh dài, chi tiết là đúng hướng. NHƯNG quy trình anh chốt vẫn là **từng phần 8–10s, anh OK mới làm tiếp** — muốn thử 1 lần dài hơn (15–20s) thì HỎI anh + báo giá trước, không tự đổi.

## 3. Bài học từ 1G-c1 (18/12)
- Kling làm đúng thứ tự 6 cảnh trong 10s, máy động, có cắt cảnh → anh khen "ok hơn".
- ⚠️ CẬN MẶT mà ảnh đầu là toàn cảnh → MẶT TRÔI (Gigachad thành người khác, già, cười). Cảnh cận mặt quan trọng → cho vào lần tạo có ẢNH ĐẦU là cận mặt đúng mẫu, hoặc để cận mặt ở đầu lần tạo. Khuôn 4 khối (18/12 tối) thêm: CHARACTER LOCK lên đầu + nhắc lại đặc điểm mặt ngay trong dòng cảnh cận — chưa thử, phần sau soát xem mặt còn trôi không.
- Câu lệnh 1G-c1 không có khối tiếng → tiếng do Kling tự chọn. Từ phần sau có khối SOUND & EXCLUSION, nghe so lại.
- Tả hướng tia / ánh sáng trong câu SCREEN DIRECTION giữ được logic góc qua các cú cắt.
- Clip thử đỡ tia 8s (ảnh đầu = khung tia chưa chạm): Kling tự thêm cận bàn tay + vòng xung kích + góc ngước — sống động hơn hẳn cách khoá 2 ảnh; màu tia hơi ngả hồng → ghi rõ màu ở dòng EFFECT (khối CHARACTER LOCK).

## 3b. VÌ SAO KEY SAU 1E TỆ DẦN (anh hỏi 18/12 tối: "1E nhiều khung cinematic vãi, mấy cái sau ngày càng tệ") — tự soát, KHÔNG lặp lại
1. Bỏ bước tra kho cảnh key (`canh-key.js` + mở ảnh mẫu) trước khi vẽ → quên luật key táo bạo (góc cực đoan, tiền cảnh, giấu trước lộ sau, 1 ý / khung, cấm đứng giữa chính diện).
2. Lấy key YẾU của bộ sau (n06, n17…) làm ảnh mẫu nét → chép của chép, chất tụt dần. ⛔ Ảnh mẫu nét LUÔN là `key1ef_*` gần tình huống nhất + mẫu nhân vật, KHÔNG lấy key n nào.
3. Hiểu sai "ảnh đầu rõ nhân vật" thành "toàn thân, đứng giữa đường" → khung chính diện đối xứng = phẳng, trông AI. "Rõ nhân vật" = cận mặt / cận mắt / bóng khổng lồ như 1E.
4. Câu lệnh kê quá nhiều đồ (nhà 3 lớp, sét phân nhánh, đá, bụi) + "nét manga chấm tram" → GPT lấp kín, dày nét. 1E = mảng phẳng lớn, rất ít nét, 1 điểm nhấn sáng.
5. Ảnh đầu bị dùng để "khai báo" nhân vật + bối cảnh thay vì là 1 khung có góc máy.
Anh chốt 18/12 tối: **khung đầu / khung cuối phải CINEMATIC, không AI.** Mẫu làm lại đạt hướng: ảnh cuối 1F-2 cận mặt Chill kiểu `key1ef_09` (máy nghiêng, nửa mặt cháy sáng, xích mờ tiền cảnh).

## 3c. MẪU ĐẠT: 1F-2 bản 2 (anh 18/12: "t luv it", "xuất sắc", "đấy chính là cái t muốn") — cảnh đánh / bắn sau này LÀM Y NHƯ VẬY
Clip `out/fin2-1fg/1f-moi/1F-2b.mp4` (R2 + Lab f2-1f clip-1f2 bản 2), tờ khung `tools/anime2d/ref/fin2/mau_1f2_duyet.webp`, câu lệnh `tools/anime2d/fin2_1fg/kehoach_1f_v2.py`, thẻ kho `ban-3`. Cái làm nên khác biệt so với bản 1:
1. **Tra kho thẻ TRƯỚC khi viết** (`canh-key.js ban-tia do-tia`), mỗi nhịp chép đúng ý 1 thẻ (ban-1 nón ngang, ban-2 bắn thẳng vào máy → trắng, che-1f: qua vai nạn nhân).
2. **Ảnh đầu = khung cuối clip trước** (`--noi-tu`) + **ảnh cuối = CẬN MẶT cinematic** (góc nghiêng, dutch, tiền cảnh xích) — không phải dáng đứng giữa khung.
3. **8 nhịp × 1–1.5s, hard cut**, mỗi nhịp 1 hành động + 1 chuyển động máy; xen cảnh TO (quái, tia, nổ) với CẬN (xích, giày, mặt).
4. **Tốc độ ghi bằng thời gian** ("crosses the whole frame in under half a second", whip pan, "everything at high speed"), "NO build-up" vì clip trước đã tụ.
5. **Tỉ lệ ghi bằng thước đo** ("ruined buildings reach only its ankles", "never side profile"), chỉ 2 nhân vật, bản đồ chỉ nhắc 2 nhân vật đó.
6. 4 khối, phần chung nén gọn, mỗi nhịp 300–400 ký tự, tổng ~4300 ký tự. Tiếng theo từng mốc giây.
Còn sót (anh vẫn duyệt): quả cầu phập phồng ~1.2s đầu, khung đường trống ở 2.5s, viền tia hơi đỏ — xem sổ lỗi mục 6; lúc ghép có thể cắt 2 chỗ đầu.

## 4. Ảnh đầu (GPT, `tools/x/gpt-image.sh`)
- Nét manga TÔ MÀU ĐỦ theo bảng màu phim (key đen trắng làm clip ngả đen trắng — thử 1F-1).
- Bản đồ + góc máy: `docs/notes/goc-may.md`. Mỗi ảnh ghi "ONLY these characters appear… Nobody else".
- Khung anh đã duyệt → SỬA TRỰC TIẾP trên ảnh đó, chỉ thay đúng chỗ cần ("EDIT image 1, keep EVERYTHING the same, change ONLY …").
- Cắn tay có máu → GPT chặn (tự làm hại) → "sets his teeth against his fist, no blood".

## 5. Tiền (fal, nháp 480p $0.049/s)
10s ≈ $0.49 / lần. Báo giá trong tin nhắn trước mỗi lần; clip tốn tiền phải được anh gật (memory feedback-clip-ai-hoi-rieng).

## 6. SỔ LỖI — làm tới đâu lỗi tới đâu GHI NGAY (anh 18/12 tối: "để sau không bao giờ mắc lại nữa")
Trước mỗi lần viết câu lệnh / vẽ khung: ĐỌC mục này.
| Ngày | Lỗi | Vì sao | Từ giờ làm |
|---|---|---|---|
| 18/12 | 1F-2: Friend ra như con thú 4–5 chân nhìn ngang, bé ngang nhà | Kling CHỈ có ảnh đầu + cuối; góc nào không có trong ảnh nó tự vẽ theo CHỮ. Câu lệnh ghi "wide side view" + tả thân chép từ key cũ n02/n03 (dáng ngang như thú) | Tả nhân vật theo dáng trong key anh DUYỆT (`key1ef_*`), không theo key cũ. Nhân vật khổng lồ: luôn ghi cỡ + vật làm thước đo ("buildings reach only its ankles") + góc ngước, CẤM "side view / profile" cho quái |
| 18/12 | 1F-2: 1.5s đầu cứng, giống ảnh tĩnh | Nhịp nối tiếp chỉ ghi "đẩy máy chậm, quả cầu phình" | Nhịp đầu (nhất là nối từ khung cuối clip trước): ngay lập tức cho THÂN + MÔI TRƯỜNG + MÁY cùng chuyển động (thân phập phồng / chồm, mây xoáy, đá bị hút, máy đẩy + chúi) |
| 18/12 | Tia ngả hồng sen dù ghi "never pink" | Kling thiên hồng với "lavender + blood-red edge" | Thử ghi "pure white core, very pale cool lavender, no magenta" + nói đỏ chỉ ở MÉP mảnh; soát màu tia mỗi clip |
| 18/12 | Khung đầu / cuối đứng giữa, chính diện, đối xứng (Chill dang tay, Gigachad trong sét) | Hiểu sai "rõ nhân vật" = toàn thân giữa khung; bỏ tra `canh-key.js`; lấy key yếu làm mẫu | Xem mục 3b. Khung đầu / cuối = CINEMATIC kiểu 1E: cận mặt / mắt, máy nghiêng, tiền cảnh, nửa sáng nửa tối |
| 18/12 | n23: thấy LƯNG người khổng lồ mà mũi bốt chĩa về máy; tư thế chắn gượng | GPT vẽ sai chiều chân, em không soát chiều chân / tay so với hướng thân | Soát ảnh: hướng mặt, mũi chân, bàn tay khớp với hướng thân. Tư thế chắn phải có lực thật (một chân trước một chân sau, nghiêng người vào lực), không đứng dạng chân đối xứng |
| 18/12 | Lab hiện 1 clip 3 lần, ảnh đầu lặp sang ô ảnh cuối | Kế hoạch khai video vào `keys`, trang luôn vẽ đủ đầu → cuối → clip | `keys` CHỈ là ảnh nạp vào model; video để ở `video`. Trang Lab đã sửa (1 ảnh = chỉ ảnh đầu) |
| 18/12 | Câu lệnh "sơ sài" | Phần chung chiếm ~½ trong giới hạn 5000 ký tự của fal | Nén phần chung, mỗi nhịp 300–400 ký tự (mục 2) |
| 18/12 | Cảnh 1 nhân vật vẫn nhắc quái + chó trong BẢN ĐỒ | Dùng chung 1 dòng bản đồ cho mọi phần | Bản đồ chỉ nhắc nhân vật CÓ trong lần tạo đó |
| 18/12 | Chuỗi lệnh `&&` dài: 1 bước lỗi (câu lệnh vượt 4700 ký tự) làm các bước sau KHÔNG chạy mà vẫn commit | Gộp nhiều việc khác nhau vào 1 chuỗi | Việc khác nhau = lệnh riêng; xem kết quả từng bước trước khi commit |
| 18/12 | 1F-2: tia đi quá chậm (anh chê) | Câu lệnh "đầu tia quét dọc phố" trong 2.5s → Kling cho tia bò chậm qua khung cả nhịp | Tia / đòn bắn: ghi rõ TỐC ĐỘ bằng thời gian ("crosses the whole frame in under half a second", speed lines, smear, whip pan) rồi mới tả hậu quả phía sau; không để 1 vật bay hết cả nhịp dài |
| 18/12 | 1F-2 tụ lực lại lần 2 dù 1F-1 đã tụ xong → chậm | Không xem clip trước đã làm tới đâu | Clip nối tiếp: bắt đầu ĐÚNG hành động tiếp theo (đã tụ thì BẮN ngay ở giây 0, ghi "NO build-up"); sau cú lấy đà mọi khung là tốc độ cao, nhịp 1–1.5s |
| 18/12 | Viết câu lệnh bắn tia mà KHÔNG tra kho cảnh key (`ban-tia`, `do-tia` — anh đã gửi rất nhiều mẫu tia) | Bỏ bước 1 của checklist 🎬 | LUÔN chạy `canh-key.js <loại>` trước khi viết câu lệnh, chép đúng ý thẻ (vd ban-1 nón NGANG khổng lồ, ban-2 tia bắn thẳng vào máy → trắng 2–3 khung) |
| 18/12 | 1F-2 bản 2: quả cầu vẫn phập phồng ~1.2s trước khi bắn dù đã ghi "NO build-up" | Ảnh đầu đang có quả cầu sáng → Kling tự cho nó lớn dần | Muốn bắn ngay thì ảnh đầu phải là khung ĐANG BẮN (tia đã phụt), hoặc nối từ khung muộn hơn của clip trước; chữ không thắng được ảnh |
| 18/12 | 1F-2 bản 2: khung 2.5s là con đường trống, không tia, không nhân vật (khung chết ~0.25s) | Nhịp "nhìn từ trên cao, tia xé qua" — Kling vẽ cảnh nền trước rồi tia mới vào | Nhịp tia lướt qua: ghi "the beam is ALREADY in frame on the first frame of this shot", không để cảnh mở bằng nền trống |
| 18/12 | 1F-2 bản 2: viền tia đỏ dày, ánh hồng | "blood-red thin outer edge" vẫn bị vẽ dày | (anh vẫn duyệt bản 2 có viền đỏ) → các cảnh SAU giữ ĐÚNG tia của clip duyệt: viền đỏ MẢNH, ghi "exactly as in the images", để liền mạch; không đổi màu tia giữa chừng |
| 18/12 | Ảnh cuối GPT 1G (C2, C3 lượt 1) lại ĐỨNG GIỮA, chính diện, đối xứng dù câu lệnh ghi "cinematic" | Chữ "cinematic" quá chung, GPT mặc định đặt nhân vật giữa | Câu lệnh ảnh GHI VỊ TRÍ: "right two-thirds, body turned three-quarters, ASYMMETRIC, never centred" + cái gì che phần dưới (hơi nước, tiền cảnh) |
| 18/12 | C3 lượt 1: chú chó QUAY MẶT về máy dù dặn "from behind"; người khổng lồ đứng khuỵu như ngồi xổm | GPT ưu tiên vẽ mặt nhân vật dễ thương; "legs like towers" không đủ | Ghi "strictly FROM BEHIND, we do NOT see his face" + tả cái thấy được (gáy, tai, lưng áo); chân "STRAIGHT, no bent knees, no squat", gót về phía máy |
| 18/12 | Ảnh cuối C2 (người khổng lồ) vẽ 3 lượt vẫn sai TỈ LỆ (chân ngắn, đầu bé xíu, nhà ở xa nên không thấy to) + GÓC → anh: bỏ ảnh cuối, chỉ ảnh đầu + mô tả | Tỉ lệ khổng lồ chỉ đọc được khi có VẬT SO SÁNH NGAY CẠNH (nhà sát chân), không phải nhà ở xa | Cảnh biến hình / dạng mới mà GPT vẽ khó: thả Kling tự diễn từ ảnh đầu (cách anh chốt); nếu cần ảnh thì ghi "buildings RIGHT BESIDE his legs reach his knees" + tỉ lệ đầu 1/8 |
| 18/12 | Lab: đoạn C4 nối tiếp hiện NHẦM ảnh đầu của đoạn trước (khung cuối C1) làm ảnh đầu, giấu ảnh cuối n33 (anh: "ảnh đỡ tia đâu") | Trang coi đoạn `noi` như đoạn thường; đẩy Lab xong không mở xem lại | Đã sửa trang (đoạn nối tiếp: ô chờ "khung cuối clip đoạn trước" + ảnh trong keys là ẢNH CUỐI). Đẩy Lab xong PHẢI soát đúng ảnh đầu / cuối từng đoạn trước khi báo anh |
| 18/12 | 1G-C4: tia đang tới vẽ thành QUẢ CẦU đỏ hồng như mặt trời, không phải luồng tia | Câu lệnh "a white point swells into the beam" → Kling vẽ đúng "điểm" tròn; ảnh đầu không có tia làm mẫu | Tả tia đang tới bằng HÌNH: "a colossal horizontal cone of light like in the previous clip", không dùng chữ point / ball; nếu cần, ảnh đầu có sẵn tia |
| 18/12 | 1G-C4: anh muốn cuối loé sáng ÔM TRỌN người, nhưng clip kết đúng n33 (tia xẻ đôi, người vẫn rõ) → không ra cảm giác "không chặn nổi" | Ảnh cuối quyết định khung cuối; chữ "flare wraps his body" thua ảnh | Muốn kết bằng loé sáng thì ẢNH CUỐI phải là khung loé sáng (vd n35 / sửa n33 cho sáng ôm người), hoặc bỏ ảnh cuối; nói rõ mâu thuẫn với anh trước khi chạy |
| 18/12 | 1G-C4: bàn tay cận cỡ người thường, ngón dài mảnh, lệch hẳn với cánh tay khổng lồ | Cận tay không nhắc tỉ lệ | Cận tay người khổng lồ: "huge thick fingers, palms as big as a building, same giant arm" |
| 18/12 | 1G-C5: cảnh kết chú chó bị vẽ CHÍNH DIỆN, đứng giữa khung dang tay chữ T, 4 giây đứng im; không thấy hố trống | Không có ảnh cuối, chữ "low behind the dog" Kling bỏ qua; ảnh đầu không có chú chó nên Kling tự dựng | Cảnh kết có nhân vật: cho ảnh cuối đúng góc (sau lưng / chéo), hoặc tả rõ "we see only his back"; cảnh giữ lâu phải có thứ chuyển động (tro rơi, khói trôi) |
| 18/12 | 2A: kịch bản "còn nửa khuôn mặt" nhưng clip vẽ mặt gần NGUYÊN, chỉ viền than hồng 1 bên | Ảnh đầu GPT vẽ đầu còn nguyên → Kling giữ theo ảnh, chữ "left half of his head is gone" thua ảnh | Tổn thương / mất bộ phận phải CÓ SẴN trong ảnh đầu (soát kỹ trước khi đẩy anh); chữ chỉ thêm được chuyển động, không xoá được thứ ảnh đang có |
| 18/12 | 2C-C1 ảnh đầu: LẶP LẠI lỗi n23 — Chaos quay lưng mà bàn tay giơ lên là vuốt xoè NGỬA LÒNG về máy; mèo hướng phải mà đệm thịt ngửa về máy (anh: "phần tay vẫn lỗi lỗi trước t bảo") | Câu lệnh GPT không nói chiều bàn tay; em soát bố cục, màu, nhân vật nhưng không soát tay | Câu lệnh ảnh PHẢI ghi chiều bàn tay theo thân ("seen from behind → we see the BACK of his fist, knuckles toward the target"; "paw pad faces the target, not the camera"). Soát ảnh: khoanh từng bàn tay / bàn chân, hỏi "thân quay đâu → lòng tay phải quay đâu" TRƯỚC khi đưa anh |
| 18/12 | Ảnh GPT hay chỉ vẽ 1 TAY của nhân vật (Chaos 2C-C1 quay lưng chỉ thấy tay giơ, tay kia biến mất) — anh: "m toàn cắt bớt 1 tay của nó" | Góc sau lưng / 3/4 GPT giấu tay xa; em không đếm tay | Câu lệnh ghi "TWO arms, both clearly visible" + đặt việc cho TỪNG tay (tay này co nắm đấm, tay kia vươn tới…). Soát: ĐẾM tay chân từng nhân vật (luật 🎬 mục 4 "đếm tay chân") trước khi đưa anh |
| 18/12 | 2C-C1: nhồi 9 nhịp / 10s (combo 6 cú trong 1.5s, 2 nhịp kết 1s mỗi cái) rồi chạy luôn, không báo anh độ dày — anh: "có phải nhiều quá so với 10s không" | Chép ý anh thành nhịp mà không đếm | TRƯỚC khi chạy: đếm nhịp, báo anh số nhịp / giây cùng câu lệnh. Trần 8 nhịp / 10s (mẫu 1F-2); nhịp KẾT có cảm xúc (thở dốc, mỉm cười) ≥2s; nhiều hơn → tách 2 lần tạo, lần sau nối khung cuối (`--noi-tu`) |
| 18/12 | Câu lệnh ghi SỐ LIỆU cụ thể ("6 hits in 1.5 seconds", "a flurry of 5 punches", "10 cú") — anh: "tránh nêu số liệu cụ thể bao nhiêu hit, không cần thiết, thả cho nó tự cân đối phù hợp hơn mình chỉ chính xác" | Chép kịch bản "8–10 cú" thành số trong câu lệnh | KHÔNG ghi số đòn / số cú / số lần trong câu lệnh: tả KIỂU đòn + cảm giác ("a relentless flurry from every side, too fast to react"). Mốc giây của từng nhịp (công thức 4 khối) vẫn giữ |
| 18/12 | 2C: đẩy ảnh lên Lab nhưng kế hoạch chỉ có `cau_en` (thiếu `cau` tiếng Việt) và sửa câu lệnh xong KHÔNG đẩy lại; chạy C1 khi câu lệnh chưa nằm trên Lab cho anh duyệt — anh: "m không đẩy promt lên lab à, sao cứ quên thế", "t bảo như nào" | Làm tay từng bước, dễ quên | File kế hoạch PHẢI sinh cả `cau` (tiếng Việt) + `cau_en`, và TỰ gọi `studio.js kehoach` ở cuối (mẫu `kehoach_2c.py`). Quy trình: ảnh đầu + câu lệnh lên Lab → anh duyệt → mới chạy |
| 18/12 | 2C-C2 ảnh đầu: Chud SAI MẶT (vẽ quay lưng, chỉ thấy nửa mặt nghiêng, không giống mẫu) + xích bay lơ lửng không đi ra từ tay — anh: "chud sai form mặt rồi, xích đi ra từ 2 tay của nó" | Đặt nhân vật mới quay lưng để làm góc qua vai → mất mặt; GPT không chép mặt mẫu nếu mặt không là trọng tâm | Nhân vật LẦN ĐẦU xuất hiện trong phần mới: ảnh đầu phải THẤY RÕ MẶT đúng mẫu (quay 3/4, ghi "EXACTLY the face of image N" + liệt kê nét mặt), không cho quay lưng. Vật cầm (xích, kiếm) phải nối liền TỪ TAY, ghi rõ tay nào nắm |
| 18/12 | Chud bị vẽ thành thanh niên anime tóc dựng nghiến răng — anh: "mặt của nó bị anime quá" | Lấy mẫu `chud_model.webp` (đã anime hoá sai) thay vì ẢNH GỐC meme (`assets/img/cine/FIN_AKA_CHUD.png`: mặt tròn bầu, lông mày rất rậm, mắt nhỏ, tóc ngắn gọn, miệng xệ) | Vẽ meme người thật: LUÔN lấy ảnh gốc trong `assets/` làm ref mặt, ghi "copy the LIKENESS, NOT a generic anime face, small eyes, real proportions"; nét anime chỉ là cách tô. Xích của Chud bắn ra từ 2 ống tay áo (anh chốt: đỡ phải lo xích từ đâu) |
| 18/12 | (anh chốt cho Chud ở 2C) Nhân vật phụ khó giữ mặt → KHÔNG cần thấy mặt: "nghiêng hẳn nhìn sau đầu thôi, không cần quay mặt", "lúc bị ném đi cũng không cần quay rõ mặt" | Mặt khó giống mẫu, mỗi lần vẽ lại tốn thời gian | Nhân vật phụ / bị đánh văng: cho quay lưng hoặc bóng nhỏ suốt clip, ghi "face never shown" ở mọi nhịp có nó (không thì Kling bịa mặt ở cảnh cận) |
| 18/12 | 2C-C2: cận Chaos chộp xích (~1.7s) mắt Chaos phát sáng TÍM (tím là màu của mèo) | Câu lệnh "the only colours: glowing PURPLE (the cat's eyes...)" — Kling gán tím cho nhân vật đang cận | Khi cảnh KHÔNG có nhân vật mang màu nhấn: bỏ màu đó khỏi bảng màu của lần tạo đó, và ghi màu mắt từng nhân vật ("the beast's eyes are always plain glowing WHITE, never purple") |
| 18/12 | 3A1: Chaos biến thành con HEO RỪNG (sừng cong, nanh) thay vì SÓI như lúc đầu + đoạn tích lực trên không yếu — anh: "cảnh đầu cần làm lại, nó tích lực trên không trông lực hơn, nó đang bị thành con heo rừng thay vì sói" | Ảnh đầu chỉ là CẬN MẮT → Kling không thấy thân, tự bịa dạng (thêm sừng, nanh); khoá nhân vật chỉ ghi "long blunt dog snout" (dễ hiểu thành mõm heo). Nhịp tích lực chỉ 1.5s, máy xa, bóng nhỏ trên nền mây | Ảnh đầu không thấy TOÀN THÂN nhân vật → Kling bịa dạng: clip cần dạng đúng thì ảnh đầu phải có cả thân (hoặc tách clip). Khoá dạng thú ghi rõ loài + điều cấm: "WOLF: long narrow wolf muzzle, NO horns, NO tusks, NOT a boar / pig". Nhịp tích lực cần ≥2s, máy gần, thứ to hơn nhân vật phản ứng (mây xoáy toạc, đất dưới nứt, sét đỏ quấn tay) |
| 18/12 | 3A1c ảnh đầu lượt 1: câu lệnh ghi "clenched fist leading the dive" nhưng GPT vẽ bàn tay VUỐT XOÈ sát máy | Cận cảnh tay quái thú GPT thiên về vuốt; không nói rõ "ngón co chặt" | Nắm đấm: ghi "fingers curled tight into a solid fist, knuckles toward X, NO open fingers, NO spread claws"; soát tay trước khi đưa Lab. Sửa bằng lệnh "edit image 1, change ONLY …" giữ nguyên phần đạt |
| 18/12 | Ghép 3A1 bản 2: toàn cảnh 3A1b đã thấy sói lao sát hố, rồi 3A1c lại quay lên trời cắt chớp từ đầu — anh: "nối ngược à, nó lao gần xuống mới có ảnh ký ức", "xài 3A1b với 1 đoạn nhỏ của 1c thôi, phần đầu 1c k cần thiết" | Ghép nguyên clip nối nguyên clip theo thứ tự tạo, không xét nhân vật đang ở đâu trong từng đoạn | Ghép nhiều clip: xem nhân vật đang ở đâu (xa → gần) rồi chỉ lấy ĐOẠN cần, bỏ phần đầu trùng lặp của clip sau; loé / ký ức chèn ngay sau đoạn gần chạm nhất |
| 18/12 | 3B: định lấy mẫu `mau/chill_xich.png` (Chill bị xích, mặt nhăn nghiến răng) làm mẫu Chill dạng thường — anh: "lấy chill nguyên bản đi đừng xài chill này" | Lấy mẫu có sẵn gần nhất trong thư mục mà không xem nó đang ở trạng thái gì | Chill dạng thường: LUÔN lấy ảnh gốc `assets/avatars/chillguy/avatarUrl.webp` (mặt lim dim, nhếch mép, chất "chill"). Mẫu nhân vật theo cảnh (bị xích, nổi điên…) chỉ dùng đúng cảnh đó |
| 18/12 | 3B làm đi làm lại 5 lượt (code ảnh gốc, nét anime, clip AI, slide) | Chưa có cách làm riêng cho cảnh kể chuyện, bê khuôn combat / anime sang | Cảnh KỂ CHUYỆN = skill `san-khau-giay` (luật + sổ lỗi riêng ở đó); "1/2 1/3" = nhịp hình on 2s / on 3s |
| 18/12 | 1C / 1D ảnh đầu lượt 1: Chill đấm sang PHẢI mà mõm quay sang TRÁI (như ngoái lại); mèo nhìn từ sau có 3 TAI | Mẫu Chill quay trái, GPT chép nguyên hướng đầu; không ghi hướng mõm, số tai | Ghi "long muzzle and black nose point to the RIGHT, toward the opponent", "exactly two ears"; soát ảnh: hướng mõm = hướng đánh, đếm cả tai |
| 18/12 | Đưa anh đọc câu lệnh dài | Anh chỉ cần biết diễn biến | Anh duyệt TIMELINE (giây · chuyện gì · máy), Lab + chat; câu lệnh lưu ngầm `cau_en` |
