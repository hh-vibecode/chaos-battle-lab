---
name: anime-2d
description: Làm PHIM / ĐOẠN ANIME 2D VẼ TAY kiểu MADHOUSE (anh chốt 16/12/2026: khuôn One Punch Man mùa 1 + dạng hắc ám kiểu Gon nổi điên HxH 2011; thay chuẩn MAPPA / JJK 14/12) — GPT chuyển meme gốc sang nhân vật anime 2D giữ đúng mặt, vẽ khung chính + nền cùng nét, code lo máy quay / impact frame / bụi / vòm lực / mưa / sét theo nhịp "on 2s", xuất mp4 kèm tiếng. Dùng cho Final Part 2 và mọi cảnh anh bảo "làm kiểu anime / vẽ 2D / chuyển sang 2D đánh nhau", kể cả đoạn 2D CHÈN GIỮA phim dựng kiểu cũ (trộn 3D + 2D). Windows + Mac.
---

# Phim anime 2D (chuẩn style MADHOUSE — anh chốt 16/12/2026)

> 🎬 (CHỐT 17/12 tối, anh: "như kia t thấy ổn" — THAY các luật cũ bên dưới nếu ngược) Cảnh anime / combat = 1 clip KLING 4.5 ~10s trọn cảnh: KHUNG ĐẦU GPT vẽ nhân vật ĐÚNG MẪU đặt lên nền (đếm tay chân; mẫu nhân vật anime phải được anh DUYỆT ẢNH TRƯỚC), câu lệnh tả kỹ góc máy / zoom từng nhịp, KHÔNG ghi tên nhân vật / phim nổi tiếng (fal chặn), nháp 480p rồi tự phóng 4K bằng Real-ESRGAN anime, GIỮ TIẾNG CỦA CLIP. Chi tiết: checklist 🎬 đầu CLAUDE.md. Bảng keyframe / vẽ key GPT bên dưới CHỈ dùng khi anh bảo vẽ key hoặc cảnh dựng bằng code.


> 🎴 (anh 17/12) TRƯỚC KHI VẼ KEY: tra `node ../meme-anime-lab/lab/canh-key.js <tình huống>` và MỞ ẢNH MẪU trong thẻ (lam-phim.md mục 0, Bước 0).

> ⭐ (anh 16/12 "từ giờ lấy đấy làm khuôn, mọi 2D mình làm ra sẽ theo hướng studio đó") KHUÔN = **MADHOUSE, One Punch Man mùa 1**
> (đạo diễn Shingo Natsume, thiết kế nhân vật Chikashi Kubota). Dạng hắc ám / nổi điên = kiểu **Gon nổi điên HxH 2011** (cũng Madhouse).
> Mẫu đã tải (KHÔNG đưa vào repo — bản quyền): `D:\meme-anime-lab-videos\ref-madhouse-opm\` (Saitama vs Genos `km2OPUctni4`, Saitama vs Boros `ErXfj3sbIfU`, bảng khung `*_sheet.jpg`).
> Câu lệnh STY mới ở mục 3 (đã thay chữ MAPPA / JJK). Chỉ học NÉT / ÁNH SÁNG / NHỊP, không chép nhân vật, áo, mặt của OPM / HxH.
>
> 🧹 (anh 16/12 "cảnh môi trường quá phức tạp gây rối, không cần thiết") **MÔI TRƯỜNG LƯỢC GIẢN TỐI ĐA**: dồn hết mắt người xem vào 2 nhân vật đang đánh + effect.
> Nền = 1–2 mảng màu phẳng (trời trơn + mặt đất trơn / nền đen / nền trắng / dải tốc độ), không nhà cửa chi tiết, không vật lặt vặt. Pha đánh dồn dập có thể
> bỏ hẳn nền (đen / trắng / màu chiêu). Chỉ vẽ chi tiết môi trường khi nó là một PHẦN của đòn (tường bị đấm vỡ, mặt đất nứt) — và chỉ đúng chỗ đó.
> 🎨 (anh 16/12) Môi trường cảnh combat CHỈ CẦN ĐƠN GIẢN, miễn **TÔNG NỀN TRÙNG với cảnh phim** đang dựng (lấy 2–3 màu chủ đạo của trời / đất ở phần phim kiểu cũ ngay trước – sau đoạn 2D) → cắt qua lại 2D ↔ phim cũ không bị lệch màu.
>
> ⚫⚪ (anh 16/12 "cảnh đánh dồn dập thành art đen trắng luôn kèm effect, trông cho chất và khác biệt") PHA ĐÁNH DỒN DẬP = **ART ĐEN TRẮNG nét mực + EFFECT**:
> nhân vật + nền chuyển đen trắng (code ở khâu dựng: xám → ép tương phản thành nét mực, nền giấy trắng / đen), effect vẽ SAU lớp đen trắng. Vào pha: cắt qua impact frame;
> ra pha: loé trắng về màu phim. Clip AI cũng ép đen trắng → che lệch màu giữa các khung. ❓ CHỜ ANH CHỐT: effect giữ MÀU (mỗi nhân vật 1 màu riêng) hay cũng trắng / đỏ;
> những đoạn nào tính là "dồn dập".
> 🖤 Chaos Chill (anh chốt 16/12): `tools/anime2d/ref/fin2/chaos_model.webp`, mô tả + thứ anh đã chê ở `docs/notes/fin2-chaos-no-mercy.md` mục ⭐.

> ⚔️ (16/12) Cảnh GIAO TRANH: làm BẢNG KEYFRAME trước (6 key / đòn) rồi mới vẽ — `docs/notes/lam-phim.md` mục 0. Đoạn đổi dáng liên tục
> được lấp bằng AI video (Seedance 2, key đầu / key cuối, vidIQ — hỏi anh + báo credit); mục 4c bên dưới là cách lấp bằng code khi không dùng AI.

Mẫu chuẩn: `tools/anime2d/canh_pain_shinra.py` (chiêu lớn, 8.5s) · `tools/anime2d/canh_gojo_pain_2d.py` (GIAO TRANH 2D, 4.1s)
· bộ dựng `tools/anime2d/a2d.py` · ảnh mẫu style `tools/anime2d/ref/` (Pain: model, raise, eyes, block, hit · Gojo: model, dash, punch · nền roof, crater).
Bản thử: `Desktop/Meme Battles/Pain Cat anime 2D - thu.mp4` (bản 1, anh "ổn đấy") → `… thu A (effect du luc).mp4` + `Gojo vs Pain anime 2D - thu B (giao tranh).mp4` (14/12, anh yêu cầu effect đủ lực).

## 0. Khác gì phim cũ
- Phim cũ: ảnh meme GỐC (ảnh chụp) dán lên nền + cine-kit. Phim anime 2D: meme được GPT **chuyển sang nét anime 2D**, nền cùng nét → mọi thứ hoà vào nhau, góc máy tự do.
- Luật "MEME LUÔN LÀ ẢNH GỐC" KHÔNG áp cho đoạn anime 2D (anh 14/12: "để nguyên bản bảo bọn nó chuyển 2D vẽ style anime nguyên bản là được").
  Nhưng vẫn GIỮ NHẬN DIỆN: cùng mặt, vệt lông, màu mắt, đồ của meme. Lệch mặt = vẽ lại.
- Giới hạn thật: GPT không giữ được nhân vật giống nhau qua chuỗi khung liên tục → KHÔNG làm sakuga từng khung. Làm **limited animation** (cách anime TV làm):
  ít hình vẽ, mỗi hình giữ lâu, chuyển động do máy quay + VFX + cắt cảnh + impact frame.

## 1. Trộn 3D (phim kiểu cũ) + 2D anime (anh 14/12)
- Phần lớn phim vẫn dựng kiểu hiện tại (cine-kit / Blender); PHA CAO TRÀO (đánh nhau, chiêu lớn) cắt hẳn sang 2D vài giây rồi quay về.
- Chỗ chuyển PHẢI là cú cắt có chủ đích: impact frame 2 màu / loé trắng / cận mắt / trắng xoá. Không hoà tan (dissolve) giữa 2 chất → nhìn như lỗi.
- Mỗi đoạn 2D xuất ra file RIÊNG (luật không tự nối) — cùng 1280×720 / 3840×2160 với phần 3D để anh ghép. Nhịp: 24fps gốc; phần 3D 50fps thì ghép vẫn ổn (anime vốn 12–24 hình/s).

## 2. Quy trình
1. **Kịch bản + shotlist** (skill `viet-kich-ban`, anh duyệt). Mỗi shot ghi: cỡ cảnh, góc, hình vẽ nào, VFX code nào, giây.
2. **Model sheet nhân vật** (1 lần / meme, lưu `tools/anime2d/ref/<meme>_model.webp`): GPT từ ảnh gốc, câu lệnh mục 3a. Soi: đúng mặt / vệt lông / mắt / đồ, không tay người. Đạt mới vẽ tiếp.
3. **Khung chính**: mỗi shot 1 hình (tư thế / góc mới) lấy MODEL SHEET làm `--ref` (không lấy ảnh gốc) để cùng nét. Nhân vật → `--green`. Cận mặt / cận mắt → vẽ cả khung (không phông xanh).
4. **Nền**: 1 nền chính không nhân vật (mục 3d). Cảnh sau / biến thể (hố sau vụ nổ, đêm, cháy) → vẽ với `--ref nền chính` để cùng bảng màu + khung cảnh.
   Chạy song song 2–3 lệnh GPT được (mỗi lệnh ~45s–3 phút). Ảnh nháp: `D:\tools\tmp\cbl-work\<việc>\` (Mac: thư mục tạm), xong việc lưu ảnh dùng được vào `tools/anime2d/ref/` dạng webp q92.
5. **File cảnh** `tools/anime2d/canh_<tên>.py` (chép mẫu Pain): `Shots([...])` + `frame(f)` + `CUES`. Toạ độ nhân vật trên nền = TỈ LỆ của nền, đặt bằng `M(fx,fy)` sau `cam()`.
   Đo toạ độ chi tiết nền (đỉnh cột, tâm hố…) bằng cách mở ảnh, đọc px / kích thước — không ước lượng mò.
6. **Soát khung**: `python tools/anime2d/canh_x.py x f=10,40,…` → ảnh ở `out/review/anime2d/<tên>/`, ghép bảng xem. Soát mục 5 rồi mới xuất.
7. **Xuất**: `python tools/anime2d/canh_x.py out/<tên>.mp4` (~20s cho 8s 720p, RAM nhỏ vì đẩy thẳng ffmpeg). Chép ra `Desktop/Meme Battles/`.
   4K: phóng nét ảnh nguồn bằng Real-CUGAN (mục 6) rồi chạy với biến môi trường `A2D_4K=1` (3840×2160). ⚠️ Mẫu Pain còn vài cỡ số cứng theo 720p (pole_h 140, cỡ 150, mảnh vỡ px) — cảnh mới viết cỡ theo `W`/`H`/`LAST['k']`.
   Python: Windows `D:/tools/rea-video/.venv/Scripts/python.exe` · Mac `python3` (cần Pillow + numpy, ffmpeg).

## 3. Câu lệnh GPT chuẩn (skill `ve-anh-gpt`, `bash tools/x/gpt-image.sh`)
⛔ STY dưới đây ĐÃ BỎ cho key mới (17/12) → dùng `prompts/CAU-LENH-CHINH.md`. Giữ lại để biết hình cũ vẽ bằng gì: `Madhouse TV anime look (One Punch Man season 1), simple, clean shapes, hand-drawn anime cel, sharp thin-to-thick ink lineart, 2-tone hard-edged cel shading with light hatching in shadows, NOT 3D, NOT a photo, NOT painterly, NOT AI art, no glow, no texture noise, no extra details.`

a) Model sheet (từ ảnh gốc, `--green --size 1024x1536`) — PHẢI mở đầu bằng câu ghi đè, vì script tự kèm "chỉ được đổi góc / tư thế":
```
ART STYLE CONVERSION IS REQUESTED (this overrides 'keep look'): redraw this exact cat from the reference photo as a 2D hand-drawn TV ANIME character,
in the style of Madhouse TV action anime (One Punch Man season 1 look): sharp, clean black ink lineart that goes thin-to-thick, angular hard-edged
cel shadows (2 tones per color) plus a few thin hatching lines in the shadow areas, crisp highlights, strong dramatic contrast; fur tufts as sharp clean
line strokes (not painted fur texture).
KEEP the identity exactly: <liệt kê mặt, vệt lông, mắt, mũi, râu, đồ, cách đứng như ảnh gốc>. Front view, full figure like the reference. <STY>
```
b) Tư thế mới (`--ref model --green --size 1024x1536`): `Same anime cat character as the reference (identical face, markings, eyes, outfit, same 2D anime cel style and lineart). NEW POSE + ANGLE: <góc máy: low-angle / over-the-shoulder…>, <tư thế>, <phối cảnh mạnh kiểu anime nếu cần>. Real cat paw with paw pads, no human hand, no fingers. <toàn thân / nửa người> fully inside the frame. <STY>`
c) Cận mặt / mắt (`--ref model --size 1536x1024`, không green): `EXTREME CLOSE-UP cinematic anime shot of the eyes only: a wide horizontal frame filled edge to edge by the face from <..> down to <..>, <biểu cảm>. The frame is filled entirely by the face (no background visible). <STY>`
d) Nền (`--size 1536x1024`): `MINIMAL anime background for a Madhouse TV action anime: <cảnh, CHỈ 1–2 mảng lớn: trời trơn + mặt đất trơn>. NO buildings detail, NO small objects. <chỗ để nhân vật, ghi "empty, nobody on it">. NO characters, NO people, NO rain, NO lightning. Wide cinematic 16:9, <đường chân trời>. simple, flat, minimal detail, clean shapes, hand-drawn anime cel background, 2-3 tones per surface, ink outlines, NOT AI art, no glow, no texture noise, no clutter, no text.`
   Mưa / sét / khói động / lửa / bụi = CODE, không cho GPT vẽ dính vào nền (luật phim 20/11).
e) Nền biến thể: `SAME anime background art style, same palette and same <trời> as the reference image, but <thay đổi>…` + `--ref nền chính`.

## 3x. Ngữ pháp MADHOUSE — One Punch Man mùa 1 (soi 48 khung Saitama vs Genos, 16/12)
- **Nhân vật**: nét đen mảnh, sắc, nhấn đậm ở chỗ khuất; bóng cel 2 tông mép cứng + 1 mảng sáng bóng nhỏ; mặt nghiêm = thêm vài nét gạch bóng (hatching). Mắt là điểm nhấn màu (vàng phát sáng tròng đen).
- **Nền**: CHỈ 2–3 khối lớn (vách đá, mặt đất, trời xanh đậm + mây trắng mảng to), màu đậm đà, không vật nhỏ → khớp luật lược giản. Nền đất = vân bụi mờ nhẹ.
- **Đòn nặng**: nổ VÀNG – CAM trắng loá ở tâm + tia lửa nhỏ, mảnh vỡ là KHỐI ĐEN sắc cạnh bay toả; vết cháy đỏ rực rãnh nứt trên đất; bụi trắng xám khối mềm cuộn.
- **Tốc độ**: nhân vật nhoè MOTION BLUR ngang cả khối (không vẽ rõ dáng) + vệt sáng; nhiều pha máy xoay nghiêng / lộn ngược (cận mặt lộn đầu, nhìn từ dưới lên trời).
- **Nhấn cảm xúc**: thẻ chữ đỏ trên nền đen (kiểu chữ 死) → kênh mình dùng cho TÊN CHIÊU; khung 2 tông đỏ – đen có vết nứt cho impact.
- **Hài ↔ nghiêm**: Saitama nét đơn giản (mắt chấm) cạnh đối thủ vẽ rất kỹ — đổi độ chi tiết theo nhịp truyện (Chill thường đơn giản → Chaos chi tiết / hắc ám).
- Dạng HẮC ÁM (Gon nổi điên, HxH 2011): thân thành khối đen nét mực cào, mắt trắng phát sáng, tóc dài bốc thẳng; nền tối giản (đen / xám), chỉ còn mắt + viền sáng.

## 4. Ngữ pháp hình (đã thử, giữ đúng)
- **On 2s**: mọi thứ "vẽ" (hạt mưa, vạch tốc độ, mảnh vỡ xoay, rung máy, sét) đổi mỗi 2 nhịp — dùng `on2(f)` / `shake()` / `rng(seed+on2(f))`. Máy phóng / lia mượt từng nhịp được.
- **Cỡ shot đan xen**: toàn cảnh → cận cực (mắt) → góc thấp → impact frame → toàn cảnh hậu quả. Shot 1–2s; impact 0.4–0.5s.
- **Impact frame**: `two_tone` đảo trắng / đen mỗi 2 nhịp + 1 nhịp `tint2` đỏ thẫm, vạch tốc độ cùng màu tương phản, rung 10, tên chiêu `title()` (CHỈ tên chiêu).
- **Ngược sáng / sét**: nhân vật thành BÓNG ĐEN (`tone=((0,0,0),1)`) đúng khung loé; bình thường nhuộm ánh cảnh `tone=((70,55,110),0.7)` để hoà nền.
- **Cận mắt**: 2 mí đen mở bằng `eyelids()` (ease_out) + máy đẩy nhẹ + loé trắng 2 nhịp khi mở hẳn.
- **Vòm lực / sóng**: `lens_dome` (phình thấu kính, trắng dần ra mép, viền trắng + vạch mực), nở `ease_out` CHẬM vừa đủ để mặt sóng ở lại trong khung (~1.4s).
- **Bụi**: `dust_mass` = 1 khối liền, 2 tông, viền mực quanh CẢ khối. Tường bụi ở MẶT SÓNG + biển bụi phủ phía sau (che phần nhà "đã bị quét").
- **Mảnh vỡ**: `debris` = tấm bê tông 2 tông + viền mực, cỡ 18–44px, ~30 mảnh. Bay ra + lên theo sóng.
- **Chuyển cảnh lớn**: trắng xoá 8 nhịp cuối shot nổ → mở từ trắng 8 nhịp ở shot sau.
- Đỉnh khung: nhân vật ở toàn cảnh đừng sát mép trên (chừa đầu); thiếu trời thì chọn góc khác / vẽ nền nhiều trời hơn.

## 4b. Bộ effect ĐỦ LỰC (anh 14/12: "đổi cảnh giao tranh sang 2D thì phải xử lý được effect đủ lực") — hàm trong a2d.py
- `cel_smoke(base, puffs, f, light, tones, hi)`: khói / bụi CEL vẽ tay — mỗi bóng = 1 cuộn tròn, mảng sáng lưỡi liềm phía nguồn sáng, viền sáng + viền mực cả khối,
  mép "sôi" theo nhiễu cuộn on 2s. Khối dày nhiều cuộn (biển bụi) → `hi=False` (không thì CHẤM BI lặp đều). Thay hẳn `dust_mass` cũ.
- `shock_ring(img, cx, cy, R, band, amp, ca)`: sóng chấn MÉO KHÔNG KHÍ + tách RGB nhẹ ở vành (ca ≤ 4, to hơn ra cầu vồng).
- `hatch_impact`: impact frame 2 màu + GẠCH MỰC manga ở vùng trung gian. NỀN phía sau phải SÁNG / phẳng (nền xám → gạch kín cả khung, rối).
- `hit_spark` (tia va chạm sao nhọn, ~6 nhịp) · `streaks` (vệt tốc độ — đi từ PHÍA đòn tới, không vắt qua mặt nhân vật) · `afterimages` (bóng mờ dọc đường lao)
  · `speed_bg` (nền tốc độ cho pha lao / tràng đòn) · `zoom_blur` · `dir_blur` · `chroma` · `glow` (chỉ vùng rất sáng) · `grade` · `ripple_rings` (Rinnegan / chấn động).
- `tip(spr, side)` + `put_at(...)`: đặt ĐẦU nắm đấm / đệm chân đúng điểm va chạm (tính từ hình, không đặt mò) — tia va chạm nổ ĐÚNG chỗ chạm.

### 💥 4b+ (anh 16/12 "cần mấy cái effect nó thật là LỰC") — bộ effect NẶNG, mẫu `canh_fin2_2a.py`
- Mỗi cú lớn xếp đủ lớp theo nhịp: 1 nhịp ÂM BẢN / tối sầm chỉ còn điểm chạm (`neg`) → nổ gai lõi trắng (`blast`) + luồng áp lực (`cone`) → sóng chấn bẻ cong (`ring`) + nhoè phóng
  (`zoom_blur` ≥ 13 mẫu) → mảnh vỡ nhiều cỡ, có mảnh TO lao sát máy (`near_shards`) → đất bật tung (`slabs`), đá nhấc lên (`rocks_up`), bụi khổng lồ (`boomdust`). Rung 24–30px rồi tắt dần.
- Môi trường phải chịu hậu quả: nhà GÃY ĐÔI (nửa trên đổ), đất cày thành rãnh lật 2 mép, cột bụi cao hơn nhà.
- Lỗi đã gặp: tách RGB ở vành sóng → viền CẦU VỒNG, phá chất đen trắng (để ca = 0) · gai nổ đều → thành BÔNG HOA (góc + độ dài phải lệch, vài gai rất dài) · sóng chấn vẽ SAU nhân vật
  làm gãy chân / mặt → vẽ trước khi đặt nhân vật · bụi nhỏ rời → như viên bi · tiếng có đoạn dạo đầu → đo điểm nổ rồi cắt `ss`.
- Loé sáng dùng `flash()` (nhân sáng, giữ mực đen), KHÔNG `blend` với trắng: khung nền đen bị xám đục.
- Đá / mảnh vỡ tiền cảnh: đặt toạ độ tay ở mép khung (`rock_lay(at=…)`), seed ngẫu nhiên hay rơi đúng MẶT nhân vật. Mảnh nổ từ tâm thì cho chạy sẵn vài nhịp để không che người ở giữa.
- Nhân vật đen trên nền đen: vẽ lót chính bóng đó lệch vài px về phía nguồn sáng (đỏ rồi trắng) làm viền sáng.
- Nhịp tích lực (mẫu `s_chom → s_dap → s_nut → s_cham3 → s_phong`): hút lực → giậm → nứt từ trên nhìn xuống → slowmo chạy TỪNG KHUNG (không on 2s), 5 khung cuối tăng tốc → âm bản → phóng.

## 4c. Giao tranh 2D (mẫu canh_gojo_pain_2d.py)
- Mỗi meme 3–4 hình: đứng thủ · lao · đòn (đấm / đá / chặn) · trúng đòn bật văng. Ảnh GPT vẽ 1 hướng, hướng kia `flip()`.
- Nhịp mẫu: đối mặt 0.6s → lao (nền tốc độ + bóng mờ) 0.5s → VA CHẠM (2 nhịp gạch mực + tia + sóng chấn + bụi chân) 0.4s
  → TRÀNG ĐÒN cắt 4 nhịp / lần giữa 2 bên (cận, tia nổ ở đầu đòn) 0.8s → CÚ QUYẾT ĐỊNH (loé trắng 2 bóng đen → văng + vệt + nhoè + tách màu) 0.5s
  → TOÀN CẢNH hậu quả (đâm tường, khói cel nổ, mảnh văng, kẻ thắng tiền cảnh ngược sáng) 1.25s. Tiếng đúng từng cú (ed_hit*, cine_strongpunch, se_wall_break…).
- Tấm "cận nắm đấm lao vào máy" GPT hay vẽ HỎNG giải phẫu (bàn chân to như bụng) → dựng cận bằng tư thế đấm + phóng máy + nhoè, không dùng tấm đó.

## 5. Lỗi đã gặp — soát trước khi đưa anh
- Bụi viền từng bóng → nhìn như MÂY BÔNG / bong bóng (xấu). Mảnh vỡ nhỏ đen → như giấy vụn / dơi. Vòm qua rồi mà nhà phía sau còn nguyên → phải phủ bụi.
- Loé sét chỉ phủ trắng cả khung → bệch, không ra sét: phải có TIA SÉT (`bolt`) + bóng đen nhân vật.
- Nhân vật toàn cảnh quá nhỏ ở cảnh hậu quả (≥ ~55px ở 720p) + bóng tiếp đất `shadow()`; không thả "vòng bụi bong bóng" khi tiếp đất.
- Khói đặt lơ lửng không chạm đất / ngoài mép khung → bỏ (nền đã có khói vẽ sẵn thì thôi).
- ✋ (anh 16/12, "pain cat m hay bị vẽ nó có 1 tay lúc đỡ hay tấn công") Depressed / Pain Cat lúc ĐỠ (dựng khiên) hoặc TẤN CÔNG hay bị GPT / AI vẽ chỉ còn 1 TAY.
  → câu lệnh key GPT + AI video ghi rõ "the cat has TWO arms, both arms visible" + tả tay kia đang làm gì (giơ chắn, chống, nắm lại); đưa ảnh tham chiếu có ĐỦ 2 tay.
  → Soát MỌI key + khung AI có Pain Cat: đếm tay. Thiếu tay → vẽ lại key bằng GPT TRƯỚC khi đưa AI (key thiếu tay thì clip AI cũng thiếu). Cùng loại lỗi: Chill "tay cụt" khi ảnh tham chiếu bị xích che tay.
- Soát: mặt nhân vật đúng meme ở MỌI hình GPT · ĐỦ TAY (đếm tay từng nhân vật) · không tay người · nhân vật không trôi khỏi nền khi máy phóng · chữ chỉ tên chiêu · tiếng không vỡ (`volumedetect` max ≤ 0 dB).

## 6. Tiếng
- `CUES` trong file cảnh: (tên tiếng trong `assets/audio` — có / không đuôi đều được, tự tìm .mp3 / .wav, giây, âm lượng, {ss, len, fin, fout}). Mưa nền nhỏ, sét đúng khung loé, tiếng chiêu đúng impact.
- KHÔNG giọng (luật 19/11 + 11/12): file có giọng thì cắt bỏ phần giọng bằng `ss` (vd `ps_shinra` từ 1.95s). Nhạc có nhịp.

## 7. Công cụ GitHub đã kéo về (14/12, máy PC: AMD RX 560 4GB — chạy qua Vulkan)
- **Real-CUGAN** `D:\tools\realcugan-ncnn-vulkan-20220728-windows\realcugan-ncnn-vulkan.exe -i a.png -o b.png -s 2 -n 0` — phóng nét ảnh anime (6s / ảnh 1672px→3344px, nét sạch hơn hẳn). Dùng trước khi xuất 4K.
- **RIFE** `D:\tools\rife-ncnn-vulkan-20221029-windows\rife-ncnn-vulkan.exe` — chèn khung. CHỈ dùng cho chuyển động máy / VFX mượt, KHÔNG cho hình vẽ nhân vật (phá chất on 2s).
- KHÔNG chạy được trên máy này (cần NVIDIA 12–24GB): ToonCrafter, Index-AniSora (bilibili, bản nhẹ 12GB, nhận khung đầu / giữa / cuối), ToonComposer (Tencent), AnimeInbet, Wan 2.2 (24–80GB), LTX-2. Muốn dùng phải thuê GPU đám mây — hỏi anh trước.
- (16/12) Thay thế đã thử, chạy được ngay: **vidIQ AI video** (Seedance 2 / MiniMax H3) — test Gojo vs Pain 5s giữ đúng mặt + đồ cả 2 meme; anh chọn Seedance. Cách dùng + giá + cách đỡ tốn: `docs/notes/lam-phim.md` mục 0.
- Mac: chưa cài 2 công cụ trên (bản macOS ở cùng trang release của nihui).
