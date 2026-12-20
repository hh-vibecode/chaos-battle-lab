---
name: kling-prompt
description: VIẾT CÂU LỆNH + QUY TRÌNH làm cảnh anime đánh nhau bằng KLING 4.5 (AI video) — cảnh liền mạch nhiều cú cắt, hiệu ứng nổ / va chạm / sóng xung kích / hào quang kiểu anime do Kling tự vẽ, giữ đúng mặt meme bằng khung đầu GPT. Học từ video mẫu full AI anh gửi 17/12/2026 (Greninja vs Charizard, nét Pokémon) + tài liệu hướng dẫn Kling 4.5. Dùng khi anh bảo "làm bằng Kling", "đánh nhau full AI", "push lên đánh nhau 1 phút cho liền mạch", hoặc cần lấp cảnh hành động bằng AI video. Gọi API qua fal.ai (`docs/notes/viec-do-17-12-kling-api.md`). Windows + Mac.
---

# Kling 4.5 — câu lệnh cảnh đánh anime (học 17/12/2026)

> ⭐ (anh 19/12) KHUNG ĐẦU = ĐỀ MỞ: ngay trước khi ra đòn, chưa chạm, sạch hiệu ứng; KHÔNG vẽ kết quả, KHÔNG nạp ảnh kết quả ở cuối. Diễn biến tả bằng chữ, hiệu ứng để Kling tự vẽ → `docs/notes/cach-lam-phim-18-12.md` mục 4f.
>
> 🎬 (CHỐT 18/12 — THAY mọi cách cũ bên dưới) Mỗi lần tạo Kling 4.5 8–10s CHỈ ẢNH ĐẦU (không ảnh cuối), câu lệnh tả thật chi tiết theo 4 KHỐI (18/12 tối): [GLOBAL VISUAL DIRECTION] + [CHARACTER LOCK] (đặt đầu) + [TIMESTAMPED CHOREOGRAPHY] (mỗi nhịp 1 đòn + 1 chuyển động máy) + [SOUND & EXCLUSION] (tiếng từng cú, No music / voice); 2 cảnh liền nhau LUÔN nối bằng khung cuối (`--noi-tu`), khung đầu để NGUYÊN không chèn ai, nhân vật / dạng mới thì GPT vẽ vào ẢNH CUỐI (`--end`) của clip mới để Kling tự do xử lý màn vào cảnh + có hình bám (anh 20/12; chỉ đổi hẳn bối cảnh mới vẽ khung đầu mới); làm từng lần một, anh OK mới làm tiếp. Khuôn + bài học: `docs/notes/cach-lam-phim-18-12.md`.


> Anh 17/12: AI giờ làm HIỆU ỨNG (nổ, lửa, nước, sóng xung kích) đẹp + mượt hơn code mình dán lên → cảnh làm bằng Kling thì
> **để Kling vẽ hiệu ứng trong cảnh**. Code chỉ bổ sung thứ AI không làm được (khớp tiếng đúng khung, chữ tên chiêu) — và chỉ khi cần.
> Luật cũ "mọi thứ chuyển động trong phim = code" KHÔNG áp cho cảnh làm bằng Kling.
> Vẫn giữ: không lồng giọng. TIẾNG: giữ tiếng của clip (anh 17/12), không tự lồng đè.

## 0b. (anh 18/12) GÓC MÁY: đọc `docs/notes/goc-may.md` TRƯỚC khi viết key / câu lệnh (bản đồ cảnh, trục 180°, ánh sáng theo hướng, tầm vóc khổng lồ, khuôn câu lệnh key).

## 0a. (anh 18/12) Học video Astra + Kling "manga → anime" → `docs/notes/hoc-manga-kling-18-12.md`
Mỗi cảnh 2–5s, nạp 2 ảnh key (đầu + cuối) có ĐỦ nhân vật, vẽ NÉT MANGA (nền đen trắng, nhân vật tô đúng màu) — KHÔNG đưa dải 3 ô; xen cảnh chi tiết / đơn giản; combat 24 hình/giây, di chuyển on 2s / on 3s lúc dựng.

## 0. Bài học từ video mẫu (Greninja vs Charizard, 230s, full AI)

Bóc bằng skill `xem-video` (`--cut 0.42`): **141 cảnh, trung bình 1,6s / cảnh** (giữa 1,2s, dài nhất 8s).
1. **Liền mạch là nhờ DỰNG, không nhờ 1 đoạn AI dài.** Mỗi cảnh 1 hành động (gầm / phun / chém / va chạm), AI chỉ phải giữ hình 1–2s → không kịp trôi mặt.
2. **1 bối cảnh + 1 bảng màu cho cả trận** (thác nước rừng phong: đỏ / xanh ngọc / trời xanh) → cắt bao nhiêu vẫn thấy 1 trận.
3. **Xen cỡ cảnh**: cận mắt / mặt (lấy đà, nộ) · toàn cảnh xa (ai ở đâu) · trung cảnh va chạm (2 hiệu ứng đấu nhau, tia lửa) · cảnh thở (nhân vật phụ núp xem, lá bay sau vụ nổ).
4. **Hiệu ứng TO, phủ gần kín khung**, vẽ phẳng có nét (lửa, phi tiêu nước, lốc, vòm nổ, bờm lửa) — hiệu ứng là nhân vật chính của khung.
5. **Cắt theo nhịp nhạc** (nhịp rơi 0,3–0,5s một lần trong cảnh).
6. Khác biệt của mình: Pokémon AI THUỘC LÒNG (gõ chữ là ra đúng). Meme của mình (Chill Guy, Pain Cat, Chaos…) AI KHÔNG biết →
   Kling 4.5 KHÔNG nhận ảnh mẫu nhân vật (đã tra fal 17/12) → **cảnh nào cũng phải có KHUNG ĐẦU** GPT vẽ nhân vật đúng mẫu đặt lên nền (đếm tay); tả bằng chữ thôi thì Chill Guy ra sai mặt (thử 17/12). ⛔ Không ghi tên nhân vật / phim nổi tiếng trong câu lệnh (fal chặn 422).

## 1. Hai cách giữ liền mạch

**A. NHIỀU CẢNH TRONG 1 LẦN TẠO (ưu tiên).** Kling 4.5 cắt cảnh đúng mốc giây ghi trong câu lệnh ("3s hard cut") và tự giữ nhân vật
giống nhau qua các cú cắt trong cùng lần tạo. → 1 lần tạo 10–15s = 3–6 cảnh ngắn, 1 khung đầu có CẢ 2 nhân vật.
**B. NỐI NHIỀU LẦN TẠO.** Khung cuối lần trước làm khung đầu lần sau (`start_image_url`), cùng khối Look + Rules y hệt.
   → (anh 18/12) dùng `tools/x/kling.js --noi-tu <clip trước.mp4> --end <key cuối> …`: tự lấy khung cuối RÕ NÉT, phóng Real-ESRGAN, thêm câu nối, in giây cắt clip trước. Kling 4.5 fal KHÔNG có nút kéo dài video.
Dùng khi cần đổi bối cảnh / dạng nhân vật (vd biến thân) hoặc lần A bị trôi.
⚠️ Đừng tạo 1 cảnh liền 30–45s: càng dài càng trôi mặt, mất tay; chỗ máy chuyển hướng hay vỡ.

## 2. Khuôn câu lệnh (thứ tự: Story → Beats → Look → Rules → Avoid)

- **Story**: 1 câu ai / ở đâu / làm gì.
- **Beats**: mốc giây cộng đủ đúng `duration`. Mỗi beat: cỡ cảnh + máy + **1 hành động chính (tối đa 2)** + **kết thúc thế nào** (để beat sau nối tiếp).
  Cắt cứng ghi đúng giây: `3s hard cut.` Cảnh liền thì ghi `One continuous shot, no cuts.`
- **Look**: khối style đặt cố định, copy y nguyên mọi lần tạo (mục 3).
- **Rules**: khoá nhân vật (màu lông, mắt, hào quang, số tay), "Only two characters", máy đứng 1 phía 2 nhân vật.
- **Avoid**: 1 dòng cuối liệt kê thứ không được xuất hiện.
- Độ dài: API fal nhận ~5000 ký tự. Độ dài / tỉ lệ / độ phân giải đặt bằng THAM SỐ, viết trong câu lệnh bị bỏ qua.
- Khung đầu gọi `@image_1`, khung cuối `@image_2`. Có khung đầu → CHỈ tả cái chuyển động, không tả cái đã có trong ảnh.
  Có cả đầu + cuối → câu lệnh = sự thay đổi ở giữa; 2 khung nên cùng bố cục, chỉ khác cái cần đổi. Khung cuối bị lờ → thêm "ends exactly as in @image_2".

## 3. Khối Look (style)

Gõ "anime style" trần → ra kiểu phim chiếu rạp bóng bẩy (viền sáng, bloom, nhoè) = chất AI. Phải ghi đủ khối style. Tả bằng LỜI, không ghi tên studio / tên phim.
- **Nét hắc ám, nền lược giản (khuôn Madhouse của mình)**:
  `2D hand-drawn TV anime, thick bold ink outlines, flat cel shading with hard two-tone shadows, high contrast dark palette, minimal simple background, limited animation feel, smear frames and speed lines on fast moves, effects drawn as flat graphic shapes with ink outlines, normal real-time speed, no 3D render, no photoreal textures.`
- **Nét chiếu rạp nền đẹp (như video Pokémon mẫu)**:
  `2D hand-drawn anime feature film, clean ink line art, cel shading, richly painted detailed backgrounds, vivid saturated palette, effects drawn as bold painterly flat shapes with ink outlines, normal real-time speed, no 3D render, no photoreal textures.`
- Chốt 1 kiểu cho cả trận (hỏi anh nếu chưa chốt), không đổi giữa chừng.

## 4. Từ vựng hiệu ứng / đòn đánh (đã thấy chạy được)

- **Va chạm**: `impact frame on contact — one black-and-white inverted frame`, `burst of speed lines and smear`, `sparks`, `dust ring expanding below them`, `shockwave ring blasts outward`, `the ground cracks`, `debris and rocks lift then burst outward`.
- **Mỗi đòn = mục tiêu + kết quả + phản ứng thân**: "fist drives into the shield → shield cracks into shards → Pain Cat is knocked back, feet sliding and gouging the ground".
- **Nổ lớn**: `explosion dome swallows the frame`, `dust wall rushing at the camera`, `ends on smoke with his red eyes glowing inside`. Kèm phá huỷ môi trường TĂNG DẦN qua các beat (đá → vách → mặt đất) để thấy tầm.
- **Hào quang / năng lượng**: ghi MÀU cố định (`red-black aura`, `purple force shield`) và khoá trong Rules: "keep elemental colors identical in every shot".
- **Nhịp nhanh – chậm**: đánh nhanh → đúng khoảnh khắc nguy hiểm nhất `sudden extreme slow motion` → `snaps back to full speed`.
- **Biến thân**: tả TIẾN TRÌNH (lan dần, to dần) chứ không chỉ "nổ"; dùng khung đầu + khung cuối.
- Ưu tiên CHUYỂN ĐỘNG + vật lý (bụi, đá, nứt, trượt) hơn hạt lấp lánh; tránh chữ chung chung `glowing`, `sparkles`, `epic`.

## 5. Máy quay

- 1 chuyển động chính mỗi beat, ghi điểm đầu + điểm cuối ("starts low behind Chaos, ends close on the shield").
- Từ dùng được: `wide shot`, `medium shot`, `close-up`, `extreme close-up on the eyes`, `low tracking shot`, `locked-off`, `pushes in`, `pulls back`, `whip pan`, `camera whips around them in a fast arc`, `slight shake on impact`.
- Máy ở 1 phía 2 nhân vật (không vượt trục) để vị trí trái / phải đọc được qua các cú cắt.
- Kéo máy ra xa thì ghi rõ nhân vật to cỡ nào lúc cuối (không thì nhân vật bé tí).

## 6. Mẫu: Chaos (Chill Guy hoá) đấu Pain Cat — 12s, 4 cảnh, khung đầu có cả 2

```
Story: On a cracked rocky plateau at dusk, the black-furred demon dog from @image_1 (Chaos) attacks the grey cat with purple ringed eyes (Pain Cat), who blocks with a purple force shield.

0–3s: Wide shot, camera low and to the side, locked-off. Chaos crouches, then launches forward; a dust ring blasts from the ground under his feet, small rocks lift.
3s hard cut. 3–5s: Close-up on Chaos's fist driving into the purple shield. Impact frame on contact — one black-and-white inverted frame, speed lines burst outward, cracks spread across the shield.
5s hard cut. 5–8s: Medium shot from behind Pain Cat. The shield shatters into purple shards, a shockwave ring expands, Pain Cat is knocked back, feet sliding and gouging the ground.
8s hard cut. 8–12s: Camera whips around both in a fast arc. Chaos lands a second punch; a red-black explosion dome swallows the frame, a dust wall rushes at the camera, ends on smoke with Chaos's red eyes glowing inside.

Look: <khối style mục 3, copy nguyên>

Rules: Only two characters. Same faces and designs as @image_1, no redesign. Chaos keeps black fur, red eyes and red-black aura in every shot. Pain Cat keeps grey fur, purple ringed eyes, both arms visible. Keep elemental colors identical in every shot. Camera stays on one side of the two fighters.

Avoid: text, subtitles, logos, 3D render, photorealism, glossy bloom, soft focus, extra characters, extra limbs, morphing faces.
```

## 7. Quy trình + tiền (fal.ai, giá 17/12/2026)

1. Bảng phân cảnh / keyframe → anh duyệt (`docs/notes/lam-phim.md`).
2. GPT vẽ: 1 tấm nhân vật nhiều góc + mỗi lần tạo 1 khung đầu có đủ nhân vật, VẼ RÕ TAY (Pain Cat hay bị cụt 1 tay — đếm tay).
3. **Báo anh số tiền + hỏi trước mỗi lần tạo.** Tạo NHÁP 480p (`resolution: "480p"`, $0.049/s → 12s ≈ $0.59).
4. Anh ưng → nâng 1080p bằng `draft-to-video` ($0.197/s → 12s ≈ $2.36). ⚠️ Nháp HẾT HẠN SAU 1 GIỜ (đo thật 17/12: tạo 14:42, hạn 15:42; tài liệu ghi 14 ngày là sai) → soát + đưa anh chốt **ngay**.
5. Cắt + dựng theo nhịp nhạc, lồng tiếng của mình (không giọng). Cần 4K thì phóng nét (Real-CUGAN như các clip trước).
- 1 phút đánh nhau ≈ 5–6 lần tạo 10–15s nhiều cảnh (hoặc ~20 lần 5s) → nháp ~2 lượt mỗi lần + nâng 1080p ≈ **$20–30 / phút**.

## 8. Soát mỗi lần tạo (trước khi đưa anh)

- Đếm tay / chân từng cảnh · mặt có giữ đúng meme · màu lông / mắt / hào quang không đổi giữa các cú cắt.
- Hành động có bị bỏ (beat nhồi > 2 việc là hay bị bỏ) · có chữ / logo lạ · nhân vật thứ 3 tự mọc ra · nhân vật bé tí cuối cảnh.
- Hiệu ứng có che mất mặt / đòn chính không · cú cắt có rơi đúng giây đã ghi.
- Lỗi → sửa câu lệnh đúng chỗ (thêm vào Rules / Avoid, bớt việc trong beat) rồi tạo lại NHÁP, không tạo thẳng 1080p.

## Nguồn đã đọc (17/12/2026)
- fal.ai Kling 4.5 Preview image-to-video (tham số + giá): https://fal.ai/models/kling/v4.5-preview/image-to-video/llms.txt
- Pika Academy, Kling 4.5 Preview prompt guide: https://pika.art/learn/kling-4-5-preview-prompt-guide
- VidGuy, How to make AI anime with Kling 4.5: https://www.vidguy.ai/blog/how-to-make-ai-anime-with-kling-4-5
- Kho câu lệnh mẫu Kling 4.5 (anime fight, wuxia, nhiều cảnh): https://github.com/BeatAPI/awesome-kling-4-5-prompts
- Shoty, anime fight scene prompts (từ vựng hiệu ứng): https://www.shoty.ai/community/blog/seedance-anime-fight-scene-prompts-5
- Trang Kling 4.5 Preview: https://kling.ai/feature/kling-4-5-preview
