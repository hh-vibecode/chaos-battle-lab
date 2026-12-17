# LOGIC LÀM PHIM — bản gọn (anh giao 16/12/2026: "xử lại 1 lần logic làm phim, clear phần k cần, học mới, keyframe cho combat")

> 🎬 (CHỐT 17/12 tối, anh: "như kia t thấy ổn" — THAY các luật cũ bên dưới nếu ngược) Cảnh anime / combat = 1 clip KLING 4.5 ~10s trọn cảnh: KHUNG ĐẦU GPT vẽ nhân vật ĐÚNG MẪU đặt lên nền (đếm tay chân; mẫu nhân vật anime phải được anh DUYỆT ẢNH TRƯỚC), câu lệnh tả kỹ góc máy / zoom từng nhịp, KHÔNG ghi tên nhân vật / phim nổi tiếng (fal chặn), nháp 480p rồi tự phóng 4K bằng Real-ESRGAN anime, GIỮ TIẾNG CỦA CLIP. Chi tiết: checklist 🎬 đầu CLAUDE.md. Bảng keyframe / vẽ key GPT bên dưới CHỈ dùng khi anh bảo vẽ key hoặc cảnh dựng bằng code.


Đây là FILE GỐC duy nhất cho mọi việc làm phim / cutscene / đoạn anime. Đọc file này TRƯỚC, rồi mới mở skill chi tiết ở mục 5.
Luật cũ trong CLAUDE.md / skill `dung-phim` đã gom về đây; dòng nào bỏ hay thay có ghi ở mục 4 (anh muốn giữ lại thì bảo).

---

> 💥 (anh 16/12, nhắc 2 lần trong ngày) **CẢNH ĐÁNH ĐẤM: EFFECT PHẢI THẬT LỰC + NHIỀU, càng căng càng tốt.** Cú nào cũng đủ lớp: âm bản → nổ lõi trắng → sóng chấn → mảnh vỡ sát máy → đất / nhà chịu hậu quả
> (công thức + lỗi đã gặp: skill `anime-2d` mục 4b+). Đừng giao bản effect hiền rồi chờ anh nhắc. Dựng + duyệt TỪNG ĐOẠN một.
> 🃏 (anh 16/12 "cứ xài cả UNO đi, cắt khung ra đưa nó xử lý là được") Clip UNO trong Kho VFX: CẮT KHUNG effect → GPT VẼ LẠI thành tranh 2D của mình (thay người, bỏ chữ, 16:9) → code cho chuyển động. Không dán thẳng clip gốc.

## 0. ⚔️ CẢNH COMBAT = LÀM THEO KEYFRAME (anh 16/12, học từ cách studio anime chia việc)

### 🎴 Bước 0: tra kho cảnh key (anh 17/12)
Trước khi vẽ key: `node ../meme-anime-lab/lab/canh-key.js <tình huống>` → MỞ ẢNH MẪU trong thẻ → khai `lab/studio.js hoc <cảnh> <thẻ>` → mới vẽ và đẩy lên Studio. Mẫu / lời chê mới của anh = thêm thẻ ngay trong phiên.
Mỗi key 1 ý, góc cực đoan, có tiền cảnh làm thước đo, giấu trước lộ sau. Cấm đứng giữa nhìn chính diện. Mẫu đạt: `tools/anime2d/ref/fin2/key1ef_01…11.webp`.

### Studio làm thế nào
- **Storyboard** (đạo diễn): chia cảnh thành từng cú cắt, mỗi cú bao lâu. 10 giây đánh nhau ≈ 6–12 khung phác.
- **Keyframe / genga** (thợ lão làng, đắt nhất): chỉ vẽ các TƯ THẾ QUYẾT ĐỊNH của 1 đòn — khởi đầu, lấy đà, xoải tay, CHẠM, theo đà.
  Đây là chỗ quyết định đòn có lực hay không. Khung "cực nét" thấy trong pha đánh anime chính là keyframe.
- **In-between / douga** (thợ vẽ khung giữa): nối các keyframe thành chuyển động liền. Việc nhiều, rẻ — giờ AI làm được phần này.
- **Hậu kỳ**: impact frame, VFX, máy rung, tiếng.

### Ta chia việc y như thế
| Vai | Ai làm | Bằng gì |
|---|---|---|
| Storyboard + keyframe (tư duy chuyển động, góc máy) | **Claude** (anh duyệt) | bảng keyframe (mục dưới) + GPT vẽ từng key từ model sheet |
| In-between | máy | code (dịch / xoay / smear) HOẶC AI video (key đầu → key cuối) HOẶC không lấp (giữ key, cắt cứng) |
| Hậu kỳ | Claude | impact frame, VFX code, tiếng của mình |

→ Cái quý nhất là **bảng keyframe đúng**, không phải vẽ nhiều. Sai key thì AI / code lấp đẹp mấy cũng nhạt.

### 1 đòn = 6 key (đếm khung ở 24 hình/s, "on 2s" = mỗi hình giữ 2 khung)
| # | Key | Giữ bao lâu | Ghi chú |
|---|---|---|---|
| K1 | THỦ THẾ (ready) | 8–16 khung (0.3–0.7s) | thế vẫn sống: thở, tóc / áo bay. Thế giữ càng lâu, đòn sau càng thấy nhanh |
| K2 | LẤY ĐÀ (anticipation) | 4–6 khung | lùi NGƯỢC hướng đánh; cú lớn lấy đà 2 lần (lùi → lùi thêm → bung) |
| K3 | XOẢI / SMEAR | 1–2 khung | đoạn nhanh nhất, thân kéo thành vệt — không cần vẽ đẹp |
| K4 | **CHẠM (impact)** | giữ 3–4 khung (hit-stop 0.1–0.16s) + 1–2 khung impact 2 màu | key đẹp nhất, vẽ kỹ nhất. Nhân vật đứng hình, VFX + máy vẫn chạy |
| K5 | THEO ĐÀ (follow-through) | 4–6 khung | VƯỢT quá điểm dừng; người trúng đòn bật lùi / văng |
| K6 | THU VỀ / PHẢN ỨNG | 6–10 khung | về thế, hoặc cắt sang mặt người bị trúng / người đứng xem |

Tràng đòn nhanh: chỉ giữ K2 → K4 mỗi cú, K1 / K6 chỉ ở đầu và cuối tràng. Pha lao xa: K3 thay bằng vệt tốc độ, không vẽ người.

### Bảng keyframe — LÀM TRƯỚC, anh duyệt TRƯỚC khi vẽ / tốn credit
Mỗi cảnh combat viết 1 bảng (để trong `prompts/kich-ban/<tên>.md`), 1 dòng = 1 key:

| # | giây | giữ (khung) | A (trái, nhìn phải) | B (phải, nhìn trái) | cỡ + góc máy | lấp khung giữa | VFX | tiếng |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 12 | thủ thế | thủ thế | toàn, ngang | — | bụi chân | — |
| 2 | 0.50 | 4 | lùi lấy đà | — | trung, thấp | code | — | vút nhỏ |
| … | | | | | | | | |

- Giữ TRỤC: A trái / B phải suốt 1 pha; ghi rõ ở mỗi dòng. Chỉ vượt trục khi có lý do (máy lia giật, lướt qua ống kính).
- Mỗi key soát: **bóng đen đọc được tư thế** (tô đen cả hình vẫn hiểu đang làm gì) · có **đường lực** (line of action) cong rõ · mặt đúng meme · chân mèo, không tay người.
- Cột "lấp khung giữa" chọn 1 trong 3 — xem dưới.

### 3 cách lấp khung giữa (chọn từng dòng, không chọn chung cả cảnh)
1. **Không lấp — giữ key + cắt cứng** (limited animation kiểu anime TV): rẻ nhất, an toàn nhất. Dùng cho K1, K4, K6, đối mặt, cận mặt.
2. **Code lấp**: dịch / xoay / phóng ảnh key theo ease + smear + bóng mờ + vệt (a2d.py `put`, `afterimages`, `streaks`; cine-kit `K.sprite smear`).
   Dùng cho lao, văng, bay, máy đẩy. Không đổi được dáng tay chân.
> 🏆 (16/12 tối, Final 2 cảnh 2 Đ1) **QUY TRÌNH ĐÃ CHẠY RA 4/4 CLIP ĐẠT, KHÔNG LÀM LẠI:** ghép khung đầu SẠCH từ key có sẵn (không nhoè, không mảnh) → cho GPT vẽ khung CUỐI từ chính khung đầu (cùng góc, cùng cỡ) → Seedance 2 720p 4s
>   → cắt lấy phần hay, đổi tốc độ, phóng nét Real-CUGAN ×2 → code đè impact / âm bản / sóng / mảnh / rung. Clip sau lấy khung cuối clip trước làm khung đầu thì nối liền. Chỉ đưa AI chỗ THÂN PHẢI CỬ ĐỘNG.
> 🆕 (anh 17/12) Đang thử cách CHO AI TỰ DO (ảnh mẫu nhân vật + bối cảnh, không khung đầu, để AI tự cắt cảnh); ra đẹp thì các luật "1 clip = 1 cú cắt" / "chỉ 2–4 pha" bên dưới bỏ → `docs/notes/viec-do-17-12-kling-api.md` mục cuối.
> ⛔ (anh 16/12) CHỈ dùng **Seedance** (17/12 anh cho thêm Kling), KHÔNG dùng MiniMax, kể cả thử nháp ("minimax chất lượng k ổn").
> 🧪 (anh 16/12 "thử đi") **Kling 4.5 Preview 1080p 5s = 200 credit** (khung đầu + khung cuối, KHÔNG nhận ảnh mẫu; gửi `expectedCredits` đúng số đã báo). Thử 2 clip MÀN BIẾN THÂN (gầm → sóng xung kích → hoá Chaos):
>   CẢ 2 ĐẠT ngay lần đầu, 1080p sẵn (không cần phóng nét), giữ đúng nét đen trắng + đỏ, khung cuối khớp đúng ảnh cuối → nối liền. Lỗi: ~1,8s đầu đứng im (cắt), 0,5s giữa clip mõm hếch lên đầu bé (cho chạy ×2 lướt qua).
>   Biến thân / đổi hình dạng lớn → Kling tốt. Khung đầu cuối phải vẽ RÕ TAY (tham chiếu ảnh có bàn tay; ảnh bị xích che tay → GPT vẽ tay cụt).
3. **AI lấp (in-between bằng AI video)**: đưa **key đầu làm khung đầu + key cuối làm khung cuối** (vidIQ `vidiq_generate_video`: `startFrameUrl` + `endFrameUrl`)
   → AI vẽ 2–5s chuyển động liền giữa 2 key. Dùng cho đoạn ĐỔI DÁNG mà code không làm được: tung đòn liên hoàn, xoay người đá, đỡ – phản đòn.
   - 1 clip AI = 1 cú cắt (1 pha giữa 2 key). Cắt ghép nhiều clip ở hậu kỳ, không bắt AI tự cắt cảnh.
   - Khi đưa khung đầu / cuối thì KHÔNG đưa thêm ảnh mẫu (ingredients) được — nên key phải vẽ từ model sheet cho đúng mặt / đồ.
   - ✅ Anh chốt 16/12: **Seedance 2** cho bản dùng ("see dance auke hơn thật"). ⛔ HỎI ANH trước mỗi lần tốn credit, báo số credit.
   - Giá (hỏi giá miễn phí bằng `vidiq_generation_models_list`): Seedance 2 720p 4s = 120 · 5s = 150 · Seedance 2 Fast 4s = 100 · MiniMax H3 4s = 24.
   - **Cách đỡ tốn credit** (anh 16/12 "tốn token quá"):
     1. Tiền mất chủ yếu vì LÀM LẠI → khoá bảng keyframe + key tĩnh cho anh duyệt TRƯỚC (vẽ ảnh GPT không tốn credit vidIQ). Chỉ sinh video khi khung đầu / cuối đã đạt.
     2. AI chỉ lấp đoạn ĐỔI DÁNG ngắn (K2 → K5, thường 1.5–3s) → xin clip **4s**, không 5–10s. Thủ thế, cận mặt, văng, bay = giữ key / code, miễn phí.
     3. 1 clip 4s cắt ra được 2–3 shot (đổi cỡ / lật / tua chậm) — tận dụng hết trước khi sinh clip mới.
     4. Chưa chắc dáng / bố cục → sửa KEY TĨNH bằng GPT (miễn phí) tới khi chắc, rồi mới chạy Seedance. Seedance 2 Fast (100 / 4s) khi không cần 1080p.
     5. Chỉ dùng cho 2–4 pha cao trào mỗi tập, không làm cả phim bằng AI.
   - ⚠️ Credit theo TÀI KHOẢN vidIQ đang nối với Claude: 16/12 có lúc phiên nối nhầm tài khoản khác (gói 150) — trước khi tạo, `vidiq_balance` xem đúng tài khoản (gói 2000) chưa.
   - Ra clip → soát từng khung (mặt, đổi bên, tay người) → chỉ lấy đoạn đạt, phần lỗi cắt bỏ / thay bằng key tĩnh.
   - Impact frame: TỰ LÀM ở hậu kỳ nếu AI bỏ sót. 🔊 (anh 17/12, THAY luật cũ "tiếng tự làm") TIẾNG: DÙNG LUÔN TIẾNG CÓ SẴN CỦA CLIP AI (HappyWan / Kling / Seedance ra kèm tiếng) — anh: "âm m lồng chán lắm, không thể như nó được". KHÔNG tự lồng SFX đè lên; chỉ cân to nhỏ, cắt nối cho khớp. Clip AI không có tiếng mới tự làm.

### Vì sao phải keyframe trước rồi mới AI (bài học test 16/12, Gojo Cat vs Pain Cat 5s)
Chỉ đưa ảnh mẫu + câu lệnh tả cả pha = AI TỰ biên đạo:
- MiniMax: đấm vào mà mặt Pain không phản ứng; sau cú đấm 2 con ĐỔI BÊN.
- Seedance: lực đánh tốt, giữ mặt tốt, nhưng xoay người đá bị rối và bỏ impact frame trắng đen.
Khoá keyframe trước thì AI chỉ còn việc nối → giữ đúng bên, đúng dáng, đúng nhịp mình muốn.
Video mẫu anh gửi 16/12 (Neji vs Yuji, 96s) cũng làm kiểu này: AI sinh từng pha + người cắt nhanh, chèn impact frame trắng đen, chữ, giọng.

### 🧹 Môi trường cảnh combat (anh 16/12) + khuôn 2D MADHOUSE
- Môi trường quá phức tạp = gây rối, không cần thiết → LƯỢC GIẢN TỐI ĐA, dồn vào 2 nhân vật + effect. Chỉ cần đơn giản (trời trơn + đất trơn, hoặc nền trơn / dải tốc độ),
  miễn **tông nền TRÙNG với cảnh phim** đang dựng (2–3 màu chủ đạo của phần phim trước – sau). Chi tiết môi trường chỉ vẽ khi nó là phần của đòn (tường vỡ, đất nứt).
- ⚫⚪ (anh 16/12) Pha đánh DỒN DẬP = art ĐEN TRẮNG nét mực + effect (chi tiết + câu còn chờ anh chốt: skill `anime-2d` đầu file).
- Mọi đoạn 2D theo nét MADHOUSE (khuôn One Punch Man mùa 1; dạng hắc ám kiểu Gon nổi điên HxH 2011) → câu lệnh ở skill `anime-2d`.

### 🎬 Ngữ pháp video mẫu Neji vs Yuji (soi lại 16/12, 2 bảng khung) → bám cái này khi làm combat
- **1 nền duy nhất cả trận**: sa mạc phẳng + trời xanh trơn, màu phẳng, ít chi tiết → AI không phải vẽ lại cảnh mỗi clip, khung nào cũng khớp nhau.
- **Màu phẳng 2 tông, nét mảnh, mặt trơn**: không bóng đổ phức tạp, không glow phủ. Chỉ có hiệu ứng màu mạnh khi ra chiêu (xanh lam chakra, đỏ máu).
- **Cỡ cảnh xoay vòng, mỗi shot 0,5–2s, cắt cứng**: toàn (2 người nhỏ xa nhau, bụi) → trung 2 người đấu tay → cận nắm đấm / cánh tay + VFX → qua vai từ sau lưng → thấp hất lên lúc lao / gồng.
- **Lao = vệt tốc độ**: thân nhoè thành vệt đen ngang khung, không vẽ dáng chạy → đỡ lỗi dáng (khớp luật "pha nhanh = vệt, không sprite").
- **Trúng đòn nặng = cột bụi khổng lồ + đá văng tảng to**, người bị đánh mờ trong bụi; máy ĐỨNG YÊN cho bụi nở 1–2s.
- **Đấu tay trung cảnh**: 2 người đứng cố định 2 bên, tay nhoè chuyển động (smear), vài tia máu đỏ; KHÔNG đổi bên.
- **Chiêu đặc trưng**: 1 hình khối rõ (vòm cầu xanh, xoáy, sóng) — gọn, đúng 1 thứ, không chồng nhiều lớp.
- Người dựng chèn thêm: chữ phụ đề, giọng kể (kênh mình KHÔNG lấy 2 thứ này), impact frame, tiếng.

### 📝 MẪU CÂU LỆNH AI VIDEO CHO 1 PHA COMBAT (Seedance 2, khung đầu + khung cuối)
Viết TIẾNG ANH, đúng thứ tự 5 khối. 1 câu lệnh = 1 pha giữa 2 key (thường K2 lấy đà → K5 theo đà), 4s.
```
[1 STYLE] 2D Japanese TV anime fight scene, flat 2-tone cel shading, clean thin lineart, flat colors,
simple flat background (same as first frame), 24fps animated on 2s, sharp motion smears on fast limbs.
[2 SHOT] <cỡ cảnh: wide / medium two-shot / close-up on fist / low angle / over-the-shoulder>,
camera <locked | slow push-in | quick pan following the dash>. <A> stays on the LEFT facing right,
<B> stays on the RIGHT facing left for the whole clip.
[3 ACTION theo giây] 0.0–0.8s: <A> <lấy đà: crouches, pulls fist back>.
0.8–1.2s: <A> <ra đòn: lunges in, body a dark speed-streak>.
1.2–1.6s: <CHẠM: fist hits B's cheek/guard>, hit-stop, shockwave ring of dust.
1.6–4.0s: <B> <phản ứng: is knocked back, skids on the ground, dust trail>, ends exactly on the last frame pose.
[4 PHYSICS/VFX] heavy impact: huge tan dust cloud and big rock chunks flying, ground cracks;
<màu chiêu nếu có, 1 thứ thôi>.
[5 KEEP] Keep both characters' faces, outfits and colors exactly as in the first frame.
No side swapping, no morphing, no extra limbs, no human hands on animal characters (round dog paws),
no text, no logo, no camera spin, no scene change.
```
- Khối 3 là quan trọng nhất: chia theo GIÂY đúng bảng keyframe (6 key) → AI không tự biên đạo. Mỗi khoảng chỉ 1 động tác.
- Pha đỡ – phản đòn: thêm "B blocks with forearm at 1.2s, then counters with ..." — vẫn ghi rõ ai bên nào.
- Pha lao: "<A> becomes a horizontal dark speed-streak across the frame" thay vì tả dáng chạy.
- Câu chặn cuối (khối 5) LUÔN giữ nguyên, kể cả khi thử MiniMax.
- Lưu câu lệnh đã dùng vào bảng keyframe của cảnh (cột "lấp khung giữa") để làm lại / sửa từ đó.

### Vẽ key bằng GPT (skill `ve-anh-gpt`)
- `--ref` = MODEL SHEET của meme (không lấy ảnh gốc mỗi lần) + nếu có cảnh mẫu thì thêm khung mẫu làm khuôn dáng / góc.
- Đoạn 2D anime: câu lệnh chuẩn ở skill `anime-2d` mục 3b. Đoạn ảnh gốc: "same photographic meme texture, NOT 3D".
- Tư thế chuẩn mỗi meme (vẽ 1 lần, dùng lại): THỦ THẾ · LẤY ĐÀ · RA ĐÒN · TRÚNG ĐÒN · NÉ (+ bay văng, lao). Câu tả từng tư thế ở skill `dung-phim` cuối file.
- Luôn ghi "real cat paw with paw pads, no human hand, no fingers" + hướng mặt cố định.

---

## 1. Chọn đường dựng
| Đường | Dùng khi | Bộ dựng | Meme là |
|---|---|---|---|
| **A. Kiểu cũ (ảnh gốc)** | phim Lore thường, cảnh 1 Final Part 2, cutscene có meme gốc | Python `tools/anime2d/cu.py` (cảnh mới) · cine-kit JS `js/film-*.js` (CHỈ sửa Final Part 1 / phim cũ) | ẢNH GỐC + code chuyển động |
| **B. Anime 2D vẽ tay** | pha cao trào Final Part 2 (từ cảnh 1E Depressed triệu hồi Friend, anh sửa 17/12), cảnh anh bảo "làm kiểu anime" | Python `tools/anime2d/a2d.py` (skill `anime-2d`) | GPT chuyển meme sang nét anime, giữ mặt |
| **C. AI in-between** | đoạn đổi dáng liên tục trong đường B (hoặc A nếu anh bảo) | key vẽ ở B/A → vidIQ khung đầu + cuối | như key |
| **Cutscene trong TRẬN** | chiêu lớn trong game | code game (js/*.js), skill `tao-vfx` / `them-meme` | ảnh gốc |

Chuyển giữa A ↔ B phải là cú cắt có chủ đích (impact frame / loé trắng / cận mắt), không hoà tan.
Cảnh mới ưu tiên Python (nhanh, nhẹ RAM, không trình duyệt ngầm); cine-kit JS chỉ để sửa phim đã có.

## 2. Quy trình chung (mọi đường)
1. **Kịch bản** (skill `viet-kich-ban`) → anh duyệt. Mỗi đòn có phản ứng (đỡ / né / trúng + bật lùi), chiêu đúng game + nguyên tác.
2. **Bảng keyframe / phân cảnh** (mục 0) → anh duyệt. Có video mẫu: anh cho mốc giây (video dài thì HỎI mốc, không tự dò cả video) → đo nhịp từng khung → bám bảng nhịp đó.
   Không giới hạn thời lượng: số anh nói là xấp xỉ, cần dài cho đủ cảnh thì cứ dài.
3. **Vẽ**: model sheet (1 lần / meme) → key → nền (GPT chỉ vẽ nền + vật cố định + key nhân vật; mọi thứ CHUYỂN ĐỘNG = code). Chạy GPT song song 2–3 lệnh, không chờ anh.
4. **Dựng** TỪNG ĐOẠN ngắn 5–12s, xuất 1 file riêng, anh OK mới sang đoạn sau (anh 14/12). Lấp khung giữa theo cột của bảng.
5. **Soát** (mục 3c) → sửa → soát lại → mới báo, kèm đường dẫn video + ảnh soát.
6. **Giao**: Desktop `Meme Battles/`, mỗi đoạn 1 file, KHÔNG tự nối. Phim dài 4K: 2 file riêng (chỉ hình / chỉ tiếng). Phim vào rạp Lab: `film-video.js` + `day-len.js`.

## 3. Luật cứng (gom từ CLAUDE.md, còn hiệu lực)
### 3a. Hình
- Mọi thứ CHUYỂN ĐỘNG (mưa, sét, khói, lửa, mây, đèn, trăng đổi màu, VFX) = CODE. GPT chỉ vẽ lớp nền / vật đứng yên / key nhân vật (anh 17/11, 20/11).
- Câu lệnh GPT luôn kèm: "simple, flat, minimal detail, clean shapes, hand-drawn anime cel, NOT AI art, no glow, no texture noise, no clutter". Ảnh GPT PNG → nén (JPG 0.86 / webp q92).
- Cảnh VFX nặng = THEO LỚP: nền (không người, không hiệu ứng) · vật có tương tác vẽ riêng phông xanh · nhân vật · VFX code · hậu kỳ (16/11). Mẫu js/film-fin1f1.js.
- Nhân vật HOÀ vào cảnh, không như PNG dán: bớt rực ~0.25–0.3, nhuộm ánh môi trường, tối dần về chân, ánh hắt mỏng 1 phía, mép mềm, bóng bầu dục mềm (20/11). Python: `tone=` trong a2d / `good()` cu.py; JS: `K.toned` + `F.tone`.
- Nền có máy trôi → nhân vật / vật / hiệu ứng đất đặt theo TOẠ ĐỘ NỀN, không toạ độ màn hình (08/12). Python: `M(fx,fy)` sau `cam()`.
- Hiệu ứng gắn chi tiết ảnh (mắt, nến, tay cầm) → ĐO toạ độ (`tools/x/plate-grid.html` / đọc px), không ước lượng (20/11). Bộ khung cùng khổ neo chung tỉ lệ + điểm chân.
- Chỗ nối 2 thứ (tay ↔ bàn tay, người ↔ nền, cảnh ↔ cảnh) phải có phương án (cùng nét, mép mờ, bụi phủ chân) + chụp soát.
- CẮT CẢNH, không cho máy bám / trượt trong khung 3D; mỗi pha 1 góc tĩnh. Pha nhanh (húc, lướt, tràng đòn) = vệt tốc độ / bóng mờ / smear + VFX va chạm, không cần vẽ người.
- Cảnh anh dặn "làm cẩn thận" → VFX mạnh (sóng chấn bóp méo, tách RGB, impact frame, cháy trắng, bóng đen mắt sáng khi gồng). Mỗi trận / cảnh 1 cấu trúc riêng, không 1 công thức.
- Tỉ lệ vật khổng lồ ↔ meme nhất quán mọi góc; vật to = đưa máy lại gần, không phóng meme. Luật cỡ chung: cao = (chân − chân trời) × C(shot) × SZ(meme), Buff Doge ×3, Gigachad ×1.7.
- Không dùng VFX vòng tròn toả (sóng âm) — anh chê 20/11; nhạc = nốt, khuông, vạch, dây rung. Vỡ sàn / nổ lớn bám đất: xem `luong-phim-blender.md` (nổ cảnh 1 Final 2 = kiểu Bom Vĩ Thú vẽ code).
- Chữ trên màn hình: CHỈ TÊN CHIÊU (vd "HOLLOW PURPLE"), tiếng Anh, không chữ Hán / Nhật, không dòng mô tả (23/11).
### 3b. Nhịp + tiếng
- ⚡ Nhịp dồn dập (02/12) — áp mọi Short / cutscene / phim cắt ra Short: sự kiện ≤2s, cắt bỏ lấy đà (không ngước trời / pan chậm), mỗi cảnh chuyển động 1–1.5s,
  dồn dập ≠ cắt vụn AMV (mỗi shot đọc trọn 1 pha). Phim KHÔNG thêm thanh máu. Chi tiết `nhip-don-dap-kenh.md`.
- Phim DÀI 16:9: nhịp anime TV — shot TB 1.3–1.8s, nhanh – chậm đan xen, lặng 0.3–0.7s trước cú quyết định, giữ hậu quả. Short: lặng ≤0.2s.
- 🔊 (anh 17/12) Cảnh làm bằng CLIP AI → giữ nguyên tiếng của clip (xem mục AI video), các dòng dưới chỉ áp cho cảnh dựng bằng code.
- Tiếng: mỗi cú 1 tiếng đúng chất (3 lớp đầu / thân / đuôi cho cú nặng, nhãn '+'), không lặp 1 file, vút nhỏ đặt TRƯỚC cú, tiếng sớm 1–2 khung so với hình, ≤9 tiếng / 10s,
  không mượn tiếng signature của meme khác, cảnh giống nhau khác nhân vật thì khác tiếng (14/12).
- KHÔNG lồng giọng (19/11, 11/12). Nhạc: có nhịp; Final Part 2 KHÔNG nhạc nền (anh tự lồng CapCut).
- Đổi tiếng phim đã xuất → chỉ thay track tiếng, không quay lại hình (14/12).
### 3c. Soát trước khi báo
- Chụp ≥1 khung / giây + mọi chỗ nghi, ĐỌC từng khung: mặt đúng meme, không tay người, không đổi bên, không lơ lửng / chìm, không bị cắt đầu, chỗ nối, cỡ đồng nhất.
- Có mẫu → đặt SONG SONG so từng điểm lệch (`tools/x/compare.js`), sửa rồi so lại (19/11).
- Tiếng: không vỡ (đỉnh ≤ 0 dB, `volumedetect`), đúng khung chạm.
- Riêng cine-kit JS: chụp `film-check.js <id> --t …` (≥360px); `film-lint.js` + `sfx-lint.js` sạch; shotlist `js/shots/<id>.json` khớp giờ sau RETIME;
  tiếng mới đo lặng đầu (`tools/x/sfx-measure.html` → `K.SND_LEAD`); nền 2D máy trôi đặt theo `M.X/M.Y` / `M.pin` (kế hoạch nâng cấp Final 1: `nang-cap-anime-fin1.md`).
- 4K không được "căng": cấm `shadowBlur` / filter trong vòng lặp từng phần tử, đo khung nặng nhất ≤ ~0.5 s/khung (24/11). Luật RAM của CLAUDE.md áp đầy đủ.
- Bảng tự soát đầy đủ (mỗi dòng 1 lần anh từng chê): skill `dung-phim` mục "✅ TỰ SOÁT". Anh chê điều MỚI → thêm 1 dòng vào đó ngay.

## 4. Đã BỎ / ĐÃ THAY (dọn 16/12 — anh muốn giữ dòng nào thì bảo)
| Luật / đoạn cũ | Thay bằng | Vì sao |
|---|---|---|
| "Ảnh nhân vật do ANH vẽ ChatGPT, Claude viết câu lệnh cho anh dán" (dung-phim) | Claude tự vẽ bằng `ve-anh-gpt` | anh dặn 9/11 tự vẽ, không bắt anh vẽ |
| "Thêm phim vào `__lab` / `openCinema()` trong game.js, anh mở Meme Cinema xem" | `film-video.js` + `danh-muc.json` Lab online | 23/11 app không vẽ phim trực tiếp; 01/12 rạp sang Lab |
| "Xuất `render-cine --scale 1.3333` (9:16 2K)" | phim 4K, skill `xuat-video` | chuẩn xuất đổi |
| "Nhạc: mỗi trận 1 bản epic chạy dài" (CLAUDE.md) | nhạc có nhịp / anh tự lồng | anh 02/12 + Final Part 2 14/12 |
| "Tư thế = ảnh riêng, anh vẽ ChatGPT 10 tư thế" (mẹo combat #9) | bảng keyframe mục 0 | 16/12 |
| "Đang chờ bộ góc máy `CineKit.cam`" | đã có (js/cine-cam.js) | xong 9/11 |
| Mẫu câu lệnh ChatGPT "anh dán" (cuối dung-phim) | câu lệnh `anime-2d` mục 3 + mục 0 trên | Claude tự gọi GPT |

## 5. Bản đồ tài liệu chi tiết (mở khi làm đúng phần đó)
- Combat cine-kit (14 mẹo đòn có lực, mẹo anime TV ít vẽ, tiếng cảnh đánh, đạo diễn cảnh đứng, bảng tự soát, API cine-kit): skill `dung-phim`.
- Anime 2D (câu lệnh GPT, ngữ pháp hình, bộ effect đủ lực, giao tranh 2D, công cụ GitHub): skill `anime-2d`.
- Impact frame / sakuga / edit kiểu CapCut: skill `edit-video` mục 8 · Nổ / tràng impact / spacing: skill `hoat-hoa-vfx`.
- Ghép meme vào cảnh hiệu ứng mẫu: skill `ghep-canh` · Vẽ ảnh: `ve-anh-gpt` · Tìm tiếng: `tim-sound` · Kịch bản: `viet-kich-ban`.
- Nhịp kênh: `nhip-don-dap-kenh.md` · Blender (nổ, vỡ sàn): `luong-phim-blender.md` · Lịch sử từng phim cũ: `films.md` · Final Part 2 đang làm: `viec-do-14-12-fin2.md`.

Nguồn học keyframe (16/12): bình luận nhóm Nghiên AI anh gửi (key frame / storyboard 6–12 khung cho 10s) ·
[kanzenshuu — quy trình làm anime](https://kanzenshuu.com/animation-production/process) · [Clip Studio — Inbetweening basics](https://tips.clip-studio.com/en-us/articles/954) ·
[screenweaver — AI anime pipeline: key drawings = first/last frame](https://www.screenweaver.ai/blog/ai-anime-production-pipeline) · [ai-video-producer-skill — keyframe-first vs video-first](https://github.com/zysilm/ai-video-producer-skill).


## Text-to-video: chỉ nhân vật + nền, câu lệnh chi tiết (anh 17/12 tối, ĐANG THỬ)
- Anh: "mấy model video mới nhất tụi nó xài text to vid là chủ yếu, dùng prompt GPT mô tả thật chi tiết các cách tấn công, xử lý các thứ là được, chứ vẽ nó bị bó hẹp và không ra được đâu".
- Cách làm: ảnh vào CHỈ gồm mẫu nhân vật (ảnh gốc / mẫu chuẩn) + 1 ảnh nền trống. KHÔNG đưa key vẽ sẵn, không khung đầu–cuối.
- 📌 (anh 17/12 tối, nói rõ) ẢNH MẪU = CHỈ những VẬT THỂ trong kịch bản cần ĐÚNG NGUYÊN BẢN (nhân vật meme, đạo cụ riêng như mảnh vỡ có mắt, xích, kiếm…, nền nếu phải khớp cảnh trước). Thứ gì không cần giống hệt (effect, đòn, đất đá, đám quỷ…) → TẢ BẰNG CHỮ, không đưa ảnh.
  Câu lệnh kể từng nhịp theo giây: ai đứng bên nào, lấy đà ra sao, đòn gì, chạm chỗ nào, phản ứng (văng, trượt, đỡ), effect (sóng chấn, bụi, mảnh vỡ), máy quay.
- Cảnh thử đầu tiên anh gợi ý: Chill Guy vs Depressed (Pain) giao tranh lúc đầu (cảnh 1C). Báo giá + anh gật mới tạo.
- Tiếng: giữ tiếng gốc của clip (luật 🔊 17/12 ở mục AI video).
- Kết quả thử ghi vào đây: được thì thành cách làm chính cho cảnh đánh, key vẽ chỉ còn dùng khi model không hiểu.
- 📌 (anh 17/12 tối) Câu lệnh text-to-video phải DẠY model: (1) KEYFRAME — 6 key / đòn K1 thủ thế · K2 lấy đà (ngược hướng đánh, cú lớn lấy đà 2 lần) · K3 smear 1–2 khung · K4 CHẠM (đứng hình 0,1–0,15s, 1–2 khung âm bản, rồi loé → lõi trắng → vòng xung kích → mảnh sát máy → đất chịu hậu quả) · K5 theo đà · K6 phản ứng; tràng đòn nhanh chỉ K2→K4;
  (2) NHỊP VẼ 1/1 · 1/2 · 1/3 (bài anh gửi): đổi đòn + cú kết trên 1/1 (24 hình/s), di chuyển thường 1/2, gồng / nhìn nhau / giữ thế 1/3 — nhiều khung KHÔNG phải lúc nào cũng đẹp, lực nằm ở tương phản giữ thế ↔ bùng nổ;
  (3) bài học anime: tương phản nhịp (đánh nhanh → khựng slow-mo cho mắt nghỉ), nén → xả, slow-mo thấy từng hạt bụi / giọt mồ hôi / không khí cong, tiếng trầm nén → tim đập / lặng 0,5s → nổ chói tai, mặt nhân vật lộ tâm trạng.
  Ảnh mẫu hiệu ứng (manga / anime) KHÔNG đưa model video → cho GPT nhìn rồi TẢ BẰNG CHỮ. Mẫu đã chạy: `prompts/kich-ban/fin2-1c-t2v.md` bản 3.
- ⚙️ `codex exec` gọi từ script PHẢI có `< /dev/null`, không thì treo mãi ở "Reading additional input from stdin". Ảnh đính kèm: `-i a.png -i b.png`, lấy câu trả lời: `-o file.txt`.
- 💳 vidIQ (17/12): Seedance 2.5 720p = 38 credit/s (10s = 380) · Seedance 2 720p = 30/s · HappyWan 720p = 14/s. vidIQ prompt tối đa 4000 ký tự.
