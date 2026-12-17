---
name: dung-phim
description: Quy trình DỰNG PHIM / CẢNH COMBAT — cảnh anime / đánh nhau = 1 CLIP AI TRỌN CẢNH (chỉ đưa mẫu nhân vật, câu lệnh GPT viết dạy 6 key / đòn; chốt 17/12); bảng keyframe + lấp khung giữa chỉ khi anh bảo vẽ key / cảnh dựng code; bộ khung CINE-KIT (js/cine-kit.js) cho phim cũ + 14 mẹo đòn có lực, mẹo anime TV, tiếng cảnh đánh, bảng tự soát. Dùng khi anh yêu cầu phim / cảnh đánh / cutscene mới hoặc sửa phim cũ.
---

# Dựng phim — ĐỌC `docs/notes/lam-phim.md` TRƯỚC (file gốc, dọn 16/12/2026)

> 🎬 (CHỐT 17/12 tối, anh: "như kia t thấy ổn" — THAY các luật cũ bên dưới nếu ngược) Cảnh anime / combat = 1 clip KLING 4.5 ~10s trọn cảnh: KHUNG ĐẦU GPT vẽ nhân vật ĐÚNG MẪU đặt lên nền (đếm tay chân; mẫu nhân vật anime phải được anh DUYỆT ẢNH TRƯỚC), câu lệnh tả kỹ góc máy / zoom từng nhịp, KHÔNG ghi tên nhân vật / phim nổi tiếng (fal chặn), nháp 480p rồi tự phóng 4K bằng Real-ESRGAN anime, GIỮ TIẾNG CỦA CLIP. Chi tiết: checklist 🎬 đầu CLAUDE.md. Bảng keyframe / vẽ key GPT bên dưới CHỈ dùng khi anh bảo vẽ key hoặc cảnh dựng bằng code.


> 🎴 (anh 17/12) TRƯỚC KHI VẼ KEY: tra `node ../meme-anime-lab/lab/canh-key.js <tình huống>` và MỞ ẢNH MẪU trong thẻ (lam-phim.md mục 0, Bước 0).

## ⚔️ CẢNH COMBAT = KEYFRAME TRƯỚC (anh 16/12) → chi tiết `docs/notes/lam-phim.md` mục 0
1. Viết BẢNG KEYFRAME: mỗi đòn 6 key — THỦ THẾ (giữ 8–16 khung) · LẤY ĐÀ ngược hướng (4–6) · SMEAR (1–2) · **CHẠM** (giữ 3–4 + 1–2 khung impact) · THEO ĐÀ vượt quá (4–6) · THU VỀ / PHẢN ỨNG (6–10).
   Mỗi dòng: giây, A trái / B phải làm gì, cỡ + góc máy, cách lấp khung giữa, VFX, tiếng. 10s đánh ≈ 6–12 key. ANH DUYỆT bảng trước khi vẽ / tốn credit.
2. Vẽ key bằng GPT từ MODEL SHEET (skill `ve-anh-gpt`, câu tả tư thế ở cuối file này). Soát: bóng đen đọc được tư thế, đường lực rõ, đúng mặt, chân mèo, đúng bên.
3. Lấp khung giữa từng dòng: GIỮ KEY + cắt cứng (rẻ nhất) · CODE (dịch / xoay / smear / bóng mờ) · AI VIDEO khung đầu = key trước, khung cuối = key sau (vidIQ, hỏi anh + báo credit).
4. Hậu kỳ của mình: hit-stop, impact frame 2 màu, rung, tiếng. 14 mẹo đòn có lực + mẹo anime TV bên dưới vẫn áp cho từng key.

## ⚡ NHỊP DỒN DẬP CỦA KÊNH — ĐỌC TRƯỚC MỌI PHIM / CUTSCENE (anh 02/12/2026) → chi tiết `docs/notes/nhip-don-dap-kenh.md`
Người xem kênh đang ở chế độ "xem game tốc độ cao": chuyển sang "xem phim cắt cảnh chậm" là lướt (mẫu xấu: Rematch Mewing vs Depressed — cảnh ngước toà nhà lên trời
+ kết ấn chậm + mất thanh máu = cảnh Pain bay lên → lãnh địa trong fin1c4). Mẫu tốt: FRIEND vs Depressed Cat — phá khung sân, chiêu cuối to, nhưng THANH MÁU vẫn trên đầu, giằng co tới giây cuối.
- **Trống sự kiện ≤ 2s** (va chạm / số dame / máu tụt / tiếng meme / đổi phase); 15s đầu ≤ 1,5s.
- **Cắt bỏ lấy đà**: không góc thiết lập / ngước trời / pan chậm; vào thẳng khoảnh khắc tung chiêu. **Mỗi cảnh chuyển động 1–1,5s**, khung tĩnh / tạo dáng ≤ 0,6s.
- **PHIM KHÔNG thêm thanh máu** (anh chốt 02/12 — luật thanh máu chỉ cho trận / cutscene trong game). Thay vào đó mỗi cú chạm phải có phản hồi rõ: tiếng đúng khung chạm + khựng + bật lùi.
- **Nhạc CÓ NHỊP** (anh 02/12): beat rõ, cú lớn rơi đúng phách; không nền epic ngân dài. Mọi tiếng / nhạc chọn xong phải CHẤM bằng CLAP (`tools/x/clap-score.py`, skill tim-sound bước 1b) trước khi gắn.
- **Tiếng meme đúng điểm chạm** (tiếng hét / câu meme viral / va chạm dồn như trống) thay cho khoảng lặng dài + nhạc epic ngân. Lặng trước cú quyết định ở Short ≤ 0,2s; không ngắt nhịp 2 lần liền.
- ⚠️ Dồn dập ≠ cắt vụn kiểu AMV (anh đã chê 12/11 "rush, đau mắt"): mỗi shot vẫn đọc rõ trọn 1 pha, chỉ là BỎ khoảng chờ giữa các pha.
- Các số nhịp anime TV bên dưới (shot TB 1,3–1,8s, giữ hậu quả 2,5–4s, lặng 0,3–0,7s) chỉ còn cho phim DÀI 16:9; Short / cutscene trong trận theo luật trên.

📚 **THƯ VIỆN CẢNH MẪU** (9/11/2026): repo riêng `hh-vibecode/meme-anime-lab`, thư mục `../meme-anime-lab` (cạnh chaos-battle-lab trong `0.van-phong-ao`).
Anh nạp clip anime → bảng cảnh + luật đạo diễn + công thức code ở `meme-anime-lab/playbook/`. TRƯỚC KHI lên bảng phân cảnh phim mới: `git pull` repo đó rồi đọc `playbook/`.
🔧 Công cụ ngoài anh gửi (Blender / Unity add-on…) = THAM KHẢO rồi TỰ DỰNG LẠI trong bộ dựng của mình, không cài vào quy trình (anh chốt 9/11). Ngoại lệ đã duyệt: Blender (nổ, vỡ sàn), Real-CUGAN / RIFE, AI video lấp khung giữa.

Ảnh nhân vật / key: Claude TỰ VẼ (skill `ve-anh-gpt`); code lo chuyển động + VFX. Mỗi nhịp 1 hành động có lý do, không VFX nứt đất, mỗi nhịp 1 tiếng, skill của meme phải giống trong game.
Mẫu đầy đủ: `docs/mau-phim/film-dvc.js` (Buff Doge vs Samurai Cheems, ~7.6s) — copy file này rồi sửa.

## ⚡ NGÂN SÁCH VẼ — CẢNH PHỨC TẠP KHÔNG ĐƯỢC "CĂNG" (anh 24/11/2026: xuất 4K làm SẬP máy Mac 2 lần — "từ h các cảnh phức tạp cũng k nhất thiết phải căng như cảnh chill guy")
**Lỗi gốc (fin1c6, khung nổi nộ kiểu Gon `gonRage`)**: vẽ lửa trắng dọc TỪNG điểm viền của ảnh (hàng chục nghìn nét), MỖI nét `stroke()` riêng
với `shadowBlur` + `'lighter'` bật sẵn. Ở 720p (xem trong app) còn chịu được; ở 4K quầng sáng to gấp 3 → mỗi khung hàng chục nghìn lần làm mờ
4K → Chrome phình RAM / GPU vô hạn → treo, sập cả máy. Sửa (Ver 718): gom nét theo (độ dày, độ sáng) → ~10 lần stroke / fill trên 1 LỚP RIÊNG
dùng lại (đúng độ phân giải thật), quầng sáng phủ **1 lần** cho cả lớp → hình y hệt, 7 khung mất 14s.
**Thiếu gì**: không có ngân sách / không đo chi phí ở 4K trước khi báo xong — chỉ soát hình ở độ phân giải thấp.
**Luật từ nay (mọi cảnh, nhất là cảnh nhiều chi tiết)**:
1. ⛔ `shadowBlur` / `ctx.filter` (blur, drop-shadow) **KHÔNG BAO GIỜ trong vòng lặp từng phần tử** (hạt, nét, đá, quỷ, đám đông…). Muốn phát sáng:
   vẽ cả nhóm lên 1 lớp (canvas dùng lại) rồi làm mờ / đổ bóng **1 lần**, hoặc dùng ảnh quầng sáng dựng sẵn (`glow()` / `blob()` kiểu film-fin1.js) dán bằng `drawImage`.
2. **Gom lệnh vẽ**: nhiều nét / hình cùng màu-độ dày-độ trong → 1 `beginPath()` … 1 `stroke()`/`fill()` (lượng tử hoá độ dày / alpha vài mức nếu cần).
3. **Không tạo canvas / gradient / đọc điểm ảnh (`getImageData`) mỗi khung**: dựng 1 lần rồi lưu (cache), canvas 4K tạo mới mỗi khung là rò RAM.
4. **Số lượng tỉ lệ với cái THẤY ĐƯỢC**: hàng nghìn phần tử nhỏ hơn 1–2px ở khung hình thì gộp / bỏ bớt; đám đông xa dùng 1 ảnh dải bóng, không vẽ từng con.
5. Chi phí tính ở **4K** (= 4× 1080p, 9× 720p): mục tiêu ≤ ~0.5 s / khung ở 4K trên MacBook Intel. Khung nào > 2 s là phải tối ưu trước khi báo xong.
6. **Đo trước khi báo xong** (bước soát bắt buộc, có rào an toàn): chạy thử 5–10 khung NẶNG NHẤT của cảnh ở 4K:
   `node tools/render-cine.js <id> out/_thu.mp4 --wide --4k --from A --to B --jobs 1 --no-audio` + `tools/x/canh-ram.sh <PID>` → đọc `vẽ … ms/khung`
   trong log; xoá file thử sau đó. (Chrome > 3GB hoặc cụm > nửa RAM → rào tự tắt = cảnh đang rò / quá nặng.)
7. Hiệu ứng "nhiều lửa / nhiều hạt" muốn đậm: tăng **độ dày / độ sáng / kích thước** từng nét chứ không tăng **số nét**.

## 🎞️ CẢNH VFX NẶNG = NỀN VẼ GPT THEO LỚP + NHÂN VẬT ẢNH GỐC GẮN BẰNG CODE (anh chốt 16/11/2026: "ghi nhớ cách này")
- Cảnh chấn động / tụ lực / nổ / sét / đá vỡ kiểu anime (vd ảnh edit đỏ – đen anh gửi 16/11, video Zenitsu 0:43–0:48) → KHÔNG dựng full 3D, KHÔNG vẽ VFX bằng code nét mảnh.
- Cách làm:
  1. Có video mẫu → chụp khung (`tools/x/video-frames.html`, skill edit-video mục 5) → mỗi nhịp lấy 1 khung làm KHUÔN bố cục (`--ref`).
  2. GPT vẽ 3–5 khung NỀN chuyển động cho mỗi nhịp: đá vỡ, tảng bay, sét, khói, màu sắc tách rời sẵn, CHỪA TRỐNG chỗ nhân vật. Khung sau lấy khung trước làm --ref, chỉ đổi vị trí sét / độ cao đá → ghép lại thành hoạt cảnh ~0.1s / khung (sét nháy, đá nổi dần).
  3. Lớp TIỀN CẢNH (mảnh vỡ bay sát máy, tia sét vắt ngang) GPT vẽ trên NỀN ĐEN → vẽ `lighter` đè lên nhân vật → có chiều sâu.
  4. Nhân vật = ẢNH MEME GỐC (giữ hồn meme, không lệch mặt giữa các khung) gắn bằng code: viền sáng + nhuộm theo màu nền, bóng đổ + bụi phủ chân (không lộ mép ghép), rung, đẩy máy chậm.
  5. Edit code đè lên: impact frame, cháy trắng, tách RGB, chớp (`K.edit`). Lớp ảnh vẽ trong `world` (F.list d:-1e9) để vẫn ăn rung / grade / impact frame — mẫu `zenPlate` / `ZSEQ` trong js/film-fin1f1.js.
- Nền 1 bộ dùng lại được cho nhiều cảnh; đổi tư thế chỉ thay ảnh nhân vật. Mỗi cảnh 3–5 tấm GPT, không phải 10–15.
- Ảnh GPT ra PNG ~2.5MB → nén JPG 0.86 (~350KB) qua trình duyệt ngầm trước khi đưa vào `assets/img/cine/`.

## ⚔️ MẸO CẢNH COMBAT (học từ phim người que đánh nhau — Animator vs Animation, Xiao Xiao; anh dặn 3/11/2026 ÁP CHO MỌI CẢNH ĐÁNH)
Cảnh đánh nào cũng phải có đủ các mẹo dưới đây — đây là thứ làm đòn "có lực", thiếu là trông đều đều, nhạt:
1. **Lấy đà (anticipation)**: trước mỗi cú lao/đấm, LÙI ngược hướng 2–4 khung (~0.1–0.15s) rồi mới bung ra. Mẫu: hàm `dash()` trong `docs/mau-phim/film-mvd.js`
   (35% đầu lùi 18 đơn vị, 65% sau `ein` lao tới).
2. **Khung nhoè (smear)**: chỉ bật `smear` ở đoạn NHANH NHẤT của cú lao (1–3 khung), không nhoè suốt.
3. **Khựng khi trúng đòn (hit-stop)** — quan trọng nhất: đúng khung chạm, NHÂN VẬT + vật thể ĐỨNG HÌNH 0.1–0.16s, còn hiệu ứng / máy quay / rung vẫn chạy;
   kèm khung impact (`impact()` 'inv'/'bw'/'red'), loé trắng, rung, sóng méo. Mẫu: mảng `HSTOP` + hàm `hs(t)` trong film-mvd.js, gọi `mew(hs(t))`.
4. **Đà sau đòn (follow-through)**: đánh xong / bị đẩy lùi thì VƯỢT quá điểm dừng rồi mới về (`backOut`), không dừng phắt.
5. **Nhịp không đều**: chậm → chậm → cực nhanh → khựng. Không để mọi động tác cùng tốc độ.
6. **Biên đạo rõ**: mỗi pha có tấn công → đỡ/né → phản đòn; 2 bên luân phiên chiếm ưu thế (trận ngang sức thì cuối cùng hoà).
7. **Hiệu ứng ít mà đúng chỗ**: vệt, bụi, tia lửa, chữ tượng thanh ĐÚNG khung chạm; máy lia theo đòn, zoom nhẹ lúc trúng.
8. **Tiếng khớp từng khung**: vút lúc vung (đầu đoạn nhanh), bốp đúng khung chạm, không lệch.
9. **Tư thế = KEYFRAME** (16/12, thay "anh vẽ ChatGPT"): mỗi nhân vật có bộ ảnh THỦ THẾ / LẤY ĐÀ / RA ĐÒN / TRÚNG ĐÒN / NÉ do Claude vẽ, đổi ảnh đúng dòng của bảng keyframe
   — câu tả tư thế ở cuối file này. Lệnh vẽ LUÔN ghi "real cat anatomy, round cat paws with paw pads, no human hands/fingers" + hướng mặt cố định (con trái nhìn PHẢI, con phải nhìn TRÁI).
10. **Khung dọc 9:16 hẹp**: 2 nhân vật cách nhau ~400 đơn vị thì máy cần dist ≳ 900 mới lọt cả 2 — soi khung trước khi báo xong.
11. **KHÔNG bó vào khung giữa** (anh chê 3/11): đặt nhân vật lệch 1/3 khung (`ox` ±0.08–0.14), nghiêng máy (`roll`), đổi phía máy theo từng đòn, máy bám theo vật đang bay.
12. **Cắt dày, chiêu ra NHANH**: mỗi shot 0.25–1s ở đoạn cao trào; gồng chiêu ≤0.5s, cắt xen 2 bên (gồng A → gồng B → bắn A → bắn B → toàn cảnh va nhau); tránh vật bay chậm 2–3s.
13. **CHIA KHUNG CHÉO** (`def.panels(t)` trong cine-kit: mỗi ô 1 máy riêng, `clip` đa giác tỉ lệ khung) cho 2 việc xảy ra cùng lúc:
    2 con biến hình đồng thời, 2 con bị hất văng mỗi con nửa khung (máy bám theo con đó) → rồi MỞ RA toàn cảnh rộng. Kẻ đường chéo trắng-đen ở `screen()`. Mẫu: `panels()` + `splitLine()` trong docs/mau-phim/film-mvd.js.
14. **Chưởng phải có lực + MÔI TRƯỜNG CHỊU ẢNH HƯỞNG** (anh dặn 3/11): ánh chưởng hắt màu xuống nền (`glow`), vết cháy xém tối tồn tại lâu (`scorch` — KHÔNG vẽ vết nứt đất),
    tảng đá sàn bật tung (`slabs`), mưa bị sóng xung kích thổi bạt / bị đẩy ra (Shinra) (`BLASTS` trong screen), bụi + hạt sáng bị HÚT vào lúc gồng (`suck`),
    mây bị vụ nổ cuối thổi tung, trời quang ra; chưởng to + có vệt đuôi; rung + sóng méo + loé ở cả lúc BẮN chứ không chỉ lúc trúng. Mẫu: docs/mau-phim/film-mvd.js.

## 🎴 MẸO ANIME TRUYỀN HÌNH: ÍT VẼ MÀ VẪN ĐẸP, CÓ LỰC (anh dặn 12/11/2026: "học làm sao để dễ nhất mà vẫn đẹp và hiệu quả")
Anime TV làm cảnh đánh với rất ít hình vẽ: dồn công vào vài khung quyết định, phần còn lại để HIỆU ỨNG, MÁY QUAY, ÂM THANH gánh.
Ta cũng thiếu tư thế y như vậy, nên LUÔN chọn mẹo rẻ trước. Xếp theo "dễ làm × hiệu quả":
1. **Pha nhanh = vệt, không vẽ người** (đã làm, anh duyệt): húc / lướt / lao vào nhau → 2 vệt sáng mảnh, đầu trắng, quầng màu riêng từng nhân vật;
   bóng mờ của người tan vào vệt trong ~0.2s; người chỉ hiện ở khung CHẠM và lúc tiếp đất. Mẫu: `streakP()` / `ramStreaks()` / `clashStreaks()` trong js/film-fin1f1.js.
2. **Giữ thế càng lâu, đòn càng nhanh** (antic hold, anim.works): trước đòn lớn giữ thế thủ 0.4–1s ("dây cao su kéo căng"), thế giữ vẫn SỐNG
   (thở nhẹ, áo / tóc / hào quang vẫn bay — `life.breath/wind`, aura); rồi ra đòn chỉ 2–4 khung. Người xem "cảm" được tốc độ mà không cần thấy.
   Obari: lấy đà 2 lần (lùi → lùi thêm chút → bung). Sau đòn GIỮ thế cuối tới hết shot để người xem kịp "nuốt" đòn.
3. **Khung chạm vẽ đậm, giữ lâu hơn khung quanh nó** (Wave Motion Cannon): hit-stop 0.1–0.2s nhân vật đứng hình, NHƯNG lửa / khói / tia lửa / máy rung
   vẫn chạy đủ tốc → mắt bị kéo vào hiệu ứng (hiệu ứng khác nhịp nhân vật = nổi bật). Kèm 1–3 khung impact âm bản / đen trắng / đỏ (`negFrames`), chỉ ở cú quyết định.
4. **Ảnh nhân vật "nhảy bậc", hiệu ứng mượt**: anime TV vẽ người 8–12 hình/s (on threes / twos), hiệu ứng + nền lia chạy đủ hình. Lúc ra chiêu nặng / người khổng lồ
   có thể lượng tử hoá thời gian của TRACK nhân vật (vd `Math.floor(t*8)/8`) cho ra chất anime; KHÔNG áp cho máy quay / hiệu ứng.
5. **Đòn ngoài khung + cắt sang phản ứng**: mỗi pha = bộ 3 (ý định → đòn → phản ứng). Khi thiếu tư thế ra đòn: thấy người vung → CẮT ĐÚNG KHUNG CHẠM sang người bị trúng
   bật lùi / người đứng xem giật mình (Clapping, Mlem…) + tiếng + mảnh vỡ. Phản ứng là shot rẻ nhất mà cho cảm xúc nhiều nhất.
6. **Ảnh tĩnh + máy chạy** (battle of still frames): khoảnh khắc ra chiêu / đối mặt = 1 ảnh đẹp + máy đẩy chậm / lia + nền đường tốc độ + rung; không cần cử động.
7. **Bóng đen ngược sáng**: tràng đòn trước vụ nổ / loé / trăng → chỉ thấy bóng đen viền sáng (che hết chi tiết tư thế, rất "ngầu").
8. **Khói / bụi che chỗ khó, rồi lộ kết quả**: va chạm chìm trong mây bụi, bên trong loé chớp + tia lửa + tiếng; bụi tan → ai đứng ai ngã. Tránh vẽ đúng khoảnh khắc khó.
9. **Tràng đòn tốc độ cao kiểu Dragon Ball**: 2 vệt đổi hướng gấp khúc, mỗi lần đụng = 1 loé + vòng sóng + tiếng ở điểm khác nhau quanh khung → không cần vẽ tay chân.
10. **Nền trừu tượng lúc cao trào**: thay nền thật bằng đường tốc độ / màu phẳng (đỏ, đen, trắng) trong 0.3–1s → khỏi lo nền khớp góc máy, nhân vật nổi bật.
11. **Mảnh vỡ hình khối đơn giản** (Yutapon cubes của Yutaka Nakamura): khối đơn giản, nhiều, văng có lực + rung máy nhoè — rẻ mà đẹp (K.debris đã có).
12. **Trục + cắt**: giữ trục (A trái / B phải); chỉ vượt trục khi có lý do (lia giật, người lướt qua ống kính, đẩy máy vào). Cắt đúng khung chạm; khung cuối shot trước khớp vị trí shot sau.
Nguồn đã đọc: wavemotioncannon.com "An Introduction to Framerate Modulation" · anim.works "Art of the Hold" · hackernoon "How to cover a fight scene…" (bộ 3, trục)
· Know Your Meme / Sakuga glossary (impact frame 1–3 khung) · animetudes (Kanada / Itano / Obari) · Wikipedia Yutaka Nakamura (khối vỡ, rung nhoè, tích luỹ cú nặng).

## 🔊 TIẾNG CẢNH ĐÁNH (anh dặn 12/11/2026 "học cả cách add sound") + CÔNG CỤ "NGHE" BẰNG MẮT
Học từ dân làm tiếng phim (Daredevil — Wilby / Stephens · Bruce Tanis hand-to-hand fight editing · Krotos · Pixflow):
1. **1 cú = 3 lớp**: ĐẦU giòn (transient, chỉ khi trúng vật cứng: kiếm, tường, hàm) · THÂN trầm (sức nặng = dải trầm, KHÔNG phải tăng âm lượng) · ĐUÔI (vang / đá rơi,
   cho cú "lắng xuống"). Mỗi lớp 1 việc riêng; lớp phụ ghi nhãn '+'. Đấm vào thân người: bớt lớp giòn (giòn quá thành hoạt hình).
2. **Như bộ trống** (Wilby): xếp cú như kick / tom / hi-hat để phủ đủ trầm – trung – cao, có nhịp lên xuống ("ebb and flow"), không đều đều.
3. **Vút (whoosh) nhỏ, đặt TRƯỚC cú**: 1 vút / 1 lần vung tay chân, chỉ nhỉnh hơn tiếng áo quần — "cảm hơn là nghe"; vút to = trông hoạt hình.
4. **KHÔNG lặp 1 tiếng** (lỗi phổ biến nhất): đổi file / đổi độ to / đổi lớp cho mỗi cú.
5. **Lặng trước cú quyết định**: 0.3–0.7s gần như im (nhạc rút, chỉ còn nền mỏng) → cú lớn nổ ra mới "đập". Đừng im tới mức mất mạch (giữ nền phòng / gió mỏng).
6. **Nhạc nhường tiếng**: lúc đánh, tiếng hiệu ứng là chính, nhạc lùi (-20 dB tương đối); nhạc chỉ được lấn ở đoạn êm hoặc đỉnh cao trào. Nhạc lấn hết = cảnh "không có lực".
7. **Đặt tiếng sớm 1–2 khung** so với khung chạm trên hình (tai chậm hơn mắt).
8. **Ít mà chắc**: ≤ 9 tiếng chính / 10s (sfx-lint soát), phần còn lại gộp thành lớp '+' của cú chính.
**Công cụ "nghe"** (Claude không nghe được tiếng): \`tools/x/film-listen.js <id> [--a --b] --out <thư mục>\` → \`<id>-listen.png\`
(① lịch tiếng · ② dạng sóng TIẾNG cam / NHẠC xanh · ③ độ to LUFS 400ms · ④ 3 dải trầm / trung / cao · ⑤ phổ tần) + \`<id>-listen.md\` bảng từng cú:
nổi lên bao nhiêu dB so 0.5s trước (cú lớn phải ≥ 4 dB), tiếng − nhạc (âm = nhạc che tiếng), có lặng trước không, rè. Chạy SAU sfx-lint, trước khi báo anh.
Trộn y công thức render-cine (chuẩn hoá -14 LUFS theo SND_LUFS, tiếng ×0.75 khi có nhạc) — CHƯA có nén nhạc theo giọng đọc (mus.vo).

## 🎥 TƯ DUY ĐẠO DIỄN cho cảnh ĐỨNG / HỘI THOẠI / RA MẮT NHÓM (anh chê 5/11: "đứng 1 hàng chán, tư duy đơn giản" — gửi ảnh mẫu Akatsuki)
Cảnh không đánh nhau vẫn phải có ý đồ máy quay. Trước khi code, viết ra cho từng shot: GÓC (thấp / cao / ngang), CỠ (toàn / trung / cận / đặc tả), AI Ở TIỀN CẢNH.
1. **Không bao giờ xếp nhân vật thành 1 hàng ngang cùng độ cao.** Mỗi người 1 độ cao + 1 tư thế: đứng trên bệ/cột, ngồi trên gờ, ngồi xổm,
   tựa cột; thủ lĩnh ở chỗ CAO NHẤT, giữa khung.
2. **3 lớp cảnh**: tiền cảnh (1 nhân vật / gờ tường sát máy, to, tối), trung cảnh (nhóm chính), hậu cảnh (trăng, thành phố). Lớp sau trôi chậm hơn → chiều sâu.
3. **Góc thấp ngước lên** cho nhóm phản diện / ra mắt: đường chân trời thấp, trăng to làm hào quang SAU ĐẦU thủ lĩnh, viền sáng (rim light) đỏ.
4. **Mỗi câu thoại = 1 góc máy riêng**: thiết lập toàn cảnh (cẩu máy lên) → trung cảnh người nói → qua vai người nghe → góc ngước người khác phản ứng
   → cận / đặc tả mắt ở câu then chốt → kéo lùi toàn cảnh ở câu chốt. Cắt cứng giữa các shot, trong shot máy luôn trôi nhẹ (đẩy vào / lia).
5. **Không để ảnh tĩnh nguyên tấm** (anh dặn): nhân vật lúc nói chuyện phải có chuyển động — thở, áo / băng đầu bay trong gió, cựa đầu.
   Cách: tách lớp từng nhân vật để nhún / nghiêng riêng, hoặc xin anh sprite sheet ChatGPT (ảnh động loop nhiều khung).
6. **Giấu danh tính đúng lúc**: bóng đen viền đỏ, tên "UNKNOWN …" khi chưa ra mắt; lộ màu đúng nhịp nhạc / tiếng (vine boom).
7. Mỗi nhân vật 1 khung riêng khi giới thiệu (ảnh tách riêng từng con), ảnh nhóm chỉ để khung chốt cuối.
Anh gửi ảnh / clip mẫu → phân tích bố cục (góc, lớp, độ cao, nguồn sáng) rồi GHI THÊM luật vào mục này.

## ✅ TỰ SOÁT TRƯỚC KHI BÁO XONG — BẮT BUỘC (anh dặn 5/11: "làm nhiều phim rồi, phải tự rút ra, không cần anh sửa")
Dựng xong 1 cảnh / 1 bản: chụp BẢNG KHUNG (≥1 khung / 1.5s, mỗi shot ≥2 khung) → đọc kỹ → chấm TỪNG dòng dưới đây → sửa hết → chụp lại → mới báo.
Mỗi dòng là 1 lần anh đã phải chê. Báo anh thì ghi rõ dòng nào chưa đạt và vì sao (vd chờ ảnh).
**Bố cục / máy quay**
- [ ] Không shot nào bó giữa khung đều đều; có lệch 1/3, nghiêng máy, đổi phía (mvd 3/11).
- [ ] Không nhân vật nào đứng thành 1 hàng cùng độ cao; có tiền – trung – hậu cảnh (fin1 5/11).
- [ ] Mỗi ~10s có ≥3 cỡ cảnh khác nhau (toàn / trung / cận / đặc tả); không shot tĩnh > 3s.
- [ ] Đối thoại: mỗi câu 1 góc máy; người nói rõ là ai (fin1 5/11).
- [ ] Mặt / đầu nhân vật chính KHÔNG bị cắt khỏi khung, không bị letterbox / phụ đề che (fin1: Friend lọt khung trên, Banana Cat lọt mép dưới).
- [ ] Khung dọc / ngang: nhân vật 2 bên mép không bị cắt nửa người.
**Chuyển động**
- [ ] Không ảnh tĩnh nguyên tấm đứng im: luôn có thở / nhún / gió / máy trôi (fin1 5/11).
- [ ] Combat đủ 14 mẹo ở trên (lấy đà, hit-stop, follow-through, nhịp không đều…); chiêu ra NHANH, gồng ≤0.5s (mvd 3/11).
- [ ] Đòn có lực VÀ môi trường phản ứng (bụi, cháy xém, mưa bị thổi…) (mvd 3/11).
**Hình / ghép nối**
- [ ] Soi CHỖ NỐI: cánh tay ↔ bàn tay, vật ↔ bóng tối, ảnh cắt ↔ nền — không mép cắt thẳng, không "dán vào" (Prologue 2/11).
- [ ] Tỉ lệ to / nhỏ đúng (vật khổng lồ vs meme) ở mọi góc máy.
- [ ] Ảnh pixel (Friend) giữ nét điểm ảnh, không nhoè; ảnh nhỏ phóng to phải làm sắc (Prologue).
- [ ] Không rối mắt: bớt chi tiết thừa khi cảnh đã nhiều thứ (Prologue: bỏ xúc tu phụ).
**Chữ / tiếng**
- [ ] Chữ trên màn hình CHỈ tiếng Anh — KHÔNG chữ Hán / Nhật (tiếng Nhật chỉ là GIỌNG đọc tên chiêu) (fin1c4 9/11: lỡ để 領域展開 / 無量空処, anh chê).
- [ ] Chữ không tràn khung, không bị vật khác che sai chỗ; font hợp thể loại (fin1: MEOWKATSUKI tràn, anh đòi font anime).
- [ ] Mỗi nhịp chính 1 tiếng, không chồng tiếng; nhạc nền không lấn giọng (Prologue 4/11).
- [ ] 🔊 **`tools/x/sfx-lint.js <idTập>` ra 0 lỗi** (chạy được cả PC lẫn Mac, không cần nghe) — BẮT BUỘC trước khi báo (anh chê fin1 10/11: giọng "Shinra Tensei" dùng 3 lần
      cho 1 chiêu, tiếng rơi gắn chỗ không có gì rơi, mượn tiếng Friend / Samurai cho Gojo–Pain, nhạc Akatsuki 8s xếp cho cảnh 32s nên tắt giữa chừng).
      Phim mới phải khai `cast:[tiền tố tiếng của nhân vật có mặt]` và mỗi dòng sfx có NHÃN thứ 5 = việc đang xảy ra trên hình; đọc bảng tiếng, so NHÃN với
      chú thích "tiếng này thật ra là gì". Giọng đọc tên chiêu / tiếng riêng của chiêu: chiêu ra 1 lần → kêu 1 lần. Nhạc: file ngắn hơn đoạn phát thì `loop:true` hoặc đổi bản dài.
- [ ] Thoại: tiếng Anh chuẩn ngữ pháp; không tự lộ thông tin anh muốn giấu (tên "UNKNOWN" khi chưa ra mắt).
**Rút từ lịch sử sửa Meme Lore 1 + 2 (git log Ver 56–521)**
- [ ] Nhân vật HOÀ vào cảnh, không "dán lên": ánh môi trường (đỏ cháy / xanh đêm), viền sáng từ nguồn sáng, tối dần về chân (MA2 Ver 298).
- [ ] Bóng đen giấu danh tính phải ĐEN THẬT (không lộ lông / màu loang), chỉ chừa thứ cố ý (mây đỏ áo, mắt) (Ep2 Ver 355–356).
- [ ] Mắt / chi tiết đặc trưng đúng chuẩn meme gốc (Rinnegan có vòng tròn đồng tâm, mắt đặt đúng vòng mắt tượng) (Ver 356, 450).
- [ ] Tên trên hộp thoại đúng tên meme (DEPRESSED CAT, không phải PAIN) (Ver 450).
- [ ] Không lộ phần thừa / lỗi che khuất: chân khổng lồ thò dưới núi, máy vượt mép nền lộ vùng trống (Ver 454, 193).
- [ ] Nền có không khí: khói / sương thấp, tàn lửa, cột khói, trăng thấp — mỗi phần phim 1 bảng màu riêng rõ ràng (MA2 Ver 249–251, 263).
- [ ] Có QUÃNG LẶNG sau nhịp lớn, chuyển cảnh mờ về đen rồi hiện dần ở chỗ đổi không khí; đánh đọc được, không rối (Ep3/4 Ver 428, MA2 Ver 263).
- [ ] Cảnh ra mắt / khổng lồ phải HOÀNH TRÁNG: khung rộng, vật to gấp nhiều lần, góc thấp (Ep2 Ver 355, MA2 Ver 217).
- [ ] Bám video / phác thảo mẫu anh gửi đúng từng nhịp (lấy đà như clip mẫu, dàn cảnh như sketch) (MA2 Ver 216, 295).
- [ ] Tiếng: va chạm đúng khung chạm đất (không kêu lúc còn trên không), 1 tiếng / 1 cú (không 2 tiếng chồng), cắt khoảng lặng đầu file,
      KHÔNG để giọng người / câu thoại lạ trong tiếng hiệu ứng (Ep2 Ver 372, 379; MA2 Ver 233; Ver 161).
- [ ] Mạch truyện khớp các tập trước (phong ấn 1 lần, thứ tự sự kiện) (MA2 Ver 228).
- [ ] Nền tối chuyển màu không bị sọc (thêm hạt nhiễu) (Prologue Ver 470).
**Nội dung**
- [ ] Đúng ý anh từng câu (đọc lại tin nhắn của anh, đánh dấu từng yêu cầu đã làm).
- [ ] Hình tạm / chờ ảnh: ghi rõ khi báo, không để anh tưởng là bản chốt.
- [ ] Không tự xuất video khi anh chưa bảo.
Anh chê điều gì MỚI → thêm 1 dòng vào bảng này ngay trong phiên (ghi phim + ngày).

## Quy trình
1. **Kịch bản → bảng phân cảnh** (gửi anh duyệt TRƯỚC khi code): mỗi shot 1 dòng — giây, cỡ cảnh + góc máy, hành động (có lý do), hiệu ứng, tiếng.
   Cảnh COMBAT: bảng phân cảnh = BẢNG KEYFRAME (mục đầu file). Anh gửi video mẫu → đo nhịp mẫu trước (Mac: skill `xem-video`; PC: ffmpeg chụp khung), bám nhịp cắt + góc máy.
2. 🖼️ **TỰ VẼ ẢNH NGAY, SONG SONG** (anh dặn 9/11/2026, nhắc nhiều lần: "trong lúc sửa đã phải tạo ảnh sẵn, đến đoạn ấy thay vào luôn"; "ảnh tạo không phải 1 phát là ưng"):
   có kịch bản / bảng phân cảnh là liệt kê MỌI ảnh cần → TỰ VẼ bằng skill `ve-anh-gpt` (`tools/x/gpt-image.sh --ref <ảnh gốc nhân vật> --green`) CHẠY NỀN
   ngay lúc bắt đầu dựng — KHÔNG hỏi anh, KHÔNG chờ, KHÔNG viết lệnh bắt anh tự vẽ. Nháp 1 ảnh soát đạt rồi vẽ loạt (2–3 ảnh song song, `timeout 420`).
   Vẽ xong: Read soát (đúng mặt, chân mèo, đúng hướng) → skill `tach-nen-anh` (`tools/x/gkey.js`) → thay ẢNH TẠM trong phim. Ảnh anh tự gửi thì dùng ảnh anh.
   Ảnh còn chờ / chưa đạt ghi CLAUDE.md mục phim ("CHỜ ẢNH") cho máy kia biết.
   **Danh sách ảnh cần vẽ**: tận dụng ảnh có sẵn (`assets/img/cine/`, `assets/avatars/<meme>/`, `tools/anime2d/ref/`). Thiếu tư thế → Claude tự vẽ (câu tả cuối file).
3. **Dựng**: cảnh MỚI ưu tiên Python (`tools/anime2d/cu.py` kiểu ảnh gốc · `a2d.py` anime 2D — skill `anime-2d`). cine-kit JS (`js/film-<id>.js` gọi `CineKit.film({...})`) để sửa Final Part 1 / phim cũ.
4. **Xem thử = 1 LỆNH** `tools/x/film-check.js <id> [--t 1.2,3.4 | --step 0.5] [--out <scratchpad>/chk] [--sfx-id <idTập>]` (Mac: `node …`, PC: `powershell -NoProfile -ExecutionPolicy Bypass -File tools/node.ps1 …`)
   → bảng khung `<out>/<id>.png` (Read) + báo cáo tiếng `<out>/<id>-sfx.md`; ~6–60s, giới hạn cứng 240s, LUÔN tự tắt trình duyệt + máy chủ (10/11 — trước đó lệnh cdp chạy tay treo 3 tiếng).
   KHÔNG chạy `cdp.js --launch … | grep` bằng tay nữa. Chụp nhỏ (`--w 320`) và chỉ các mốc vừa sửa để đỡ tốn.
   📐 **Bảng phân cảnh = DỮ LIỆU** (10/11, Bước 6): phim MỚI phải có `js/shots/<id>.json` — `[{t0,t1,co,goc,hanhDong,loai,anh:[],sfx:[],ghiChu}]`
   (1 dòng = 1 shot nhìn thấy, phủ kín 0→DUR; mẫu `js/shots/fin1c4.json`; giá trị co / goc / loai xem đầu `tools/x/film-lint.js`).
   film-check tự chạy `tools/x/film-lint.js <id>` → `<out>/<id>-shots.md`: đánh 0.2–0.9s, không shot > 3s, ≥ 3 cỡ / 10s, thở 1.4–1.6s sau nổ lớn,
   âm bản ±0.1s ở mỗi va chạm (nhãn tiếng có đấm / trúng / va / đập), ảnh có trong imgs. Chỉ báo anh khi film-lint **0 lỗi** (lệch có chủ ý thì ghi lý do cho anh).
   🎞️ **(23/11) App CHỈ phát video**: soát xong → `tools/x/film-video.js <id>` (Windows / Mac, ~1 phút) tự đẩy video lên GitHub Releases (giữ 2 bản: mới nhất + bản trước) + ghi link vào `video/films.json` → phát hành CHỈ films.json (video không vào repo). Không có video thì anh KHÔNG xem được phim trong app (app không vẽ trực tiếp nữa — vẽ trực tiếp làm treo máy anh). Phim mới → thêm id vào `FILMS` trong film-video.js + 1 mục `phim.muc` trong `meme-anime-lab/lab/danh-muc.json`, rồi `meme-anime-lab/lab/day-len.js` (Lab online).
5. **Xuất bản YouTube** (chỉ khi anh bảo): 4K, phim dài giao 2 file riêng chỉ hình / chỉ tiếng — skill `xuat-video` + CLAUDE.md mục Xuất video.

## 🧩 TẬP DÀI = NHIỀU CẢNH (anh chốt 9/11/2026) — `CineKit.seq`
- Mỗi CẢNH là 1 `CineKit.film({id, DUR, imgs CHỈ ảnh cảnh đó, sfx, fadeIn:false/fadeOut:false nếu nằm giữa tập …})`.
  TẬP = `CineKit.seq({id, title, VW, VH, parts:[id cảnh…], mus:[nhạc nền theo giây CẢ TẬP]})` → trong game xem liền 1 mạch, 1 thanh tua.
- Xuất (Mac): `render-cine <idTập>` = cả tập · `render-cine <idCảnh>` = RIÊNG cảnh đó (chỉ nạp ảnh cảnh đó) → sửa cảnh nào xuất lại cảnh đó, rồi ghép.
  Mỗi cảnh cần tệp `js/film-<idCảnh>.js` (playCineKit tải theo tên); cảnh nằm chung code thì tệp đó chỉ cần tải file chung (mẫu `js/film-fin1c1.js`).
- Ảnh chỉ TẢI khi phim phát. Dò cảnh dùng ảnh nào: đặt `window.__ckImgLog=new Set()` rồi step cả tập (mẫu: danh sách ảnh trong `CUTS` ở film-fin1.js).
- Final Part 1: `fin1` = fin1c1 (phố, 0–16.5s) + fin1c2 (Friend phá, 16.5–37s) + fin1c3 (nóc nhà, 37–69.2s), cắt từ bản vẽ chung `MAIN` trong film-fin1.js.
  Thêm cảnh mới (Gojo vs Pain…): file riêng `js/film-<id>.js` + thêm id vào `FIN1_PARTS` (sau fin1c3).

## CINE-KIT — cái gì ở đâu (js/cine-kit.js)
- Thế giới 2.5D: x phải, y lên, z sâu; đất y=0; 1 meme cao 100 (Buff Doge 200). Nhân vật = ảnh phẳng quay về máy, chân chạm đất, có bóng.
- **Máy quay** `shots:[{t0,t1,a:{…},b:{…},ease}]`: `tx,ty,tz` điểm nhìn · `dist` · `yaw` (0 = đứng phía −z; −90 = đứng bên TRÁI nhìn sang phải; 180 = sau lưng)
  · `pitch` (+ nhìn từ trên xuống: 45–75 = góc cao chéo / gần thẳng đứng; âm = góc ngước) · `roll` (nghiêng máy kiểu dutch) · `fov` · `ox,oy` (lệch khung).
  Giữa 2 shot = cắt cứng; bay vòng = đổi `yaw` trong 1 shot (vd −20 → 190).
- `K.sprite(F,{img,x,z,y,h,flip,lean,a,white,smear:{dx,dy,dz,n} (dx = VẬN TỐC, vệt kéo ra phía sau),aura:{col:'r,g,b',k}})`
- Hiệu ứng thế giới: `K.smoke` (khói toon, `swirl` xoáy, `tint`, `a`), `K.ring` (sóng xung kích trên đất), `K.slash` (vệt chém trăng khuyết, `k` tiến độ vung),
  `K.sparks`, `K.debris`. Hiệu ứng màn hình: `K.speedLines`, `K.panLines`, `K.sfxText` (chữ tượng thanh), `K.flash`, `K.letterbox`, `K.vignette`.
- Hào quang: `aura:{preset:'ssj'|'ki'|'haki'|…, k, seed}` → lửa shader (skill `tao-vfx`); hậu kỳ `post(F,t)` → sóng bóp méo / zoom blur / tách màu / khí nóng.
- `impact(t)` trả `'inv'` / `'bw'` / `'red'` = khung impact (2–4 khung là đủ); `shake(t)` = biên độ rung.
- Chuyển động nhân vật dùng `K.twos(t)` (giật 12 hình/giây như anime vẽ tay); máy quay + hiệu ứng để mượt.
- Ảnh gốc nhìn sang trái/phải → hàm `faceFlip` trong film-dvc.js tự lật theo vị trí đối thủ TRÊN MÀN HÌNH (máy bay vòng ra sau thì tự đổi).
- Muốn có góc nhìn sau lưng → cần ảnh "quay lưng" riêng (vd `CINE_SM_BACK`); không có thì tránh shot đó.

## 🎥 CineKit.cam — góc máy + nhịp + hiệu ứng LÀM SẴN (js/cine-cam.js, 9/11/2026, số lấy từ meme-anime-lab/playbook)
`playCineKit` tự tải sau cine-kit. Trong film: `const C=CineKit.cam;`. Tự kiểm: trang `tools/x/cine-cam-test.html` (`window.__done` = "OK …").
- **Góc máy** (trả MẢNG shot, ghép bằng `C.seq(...)`; `C.check(shots)` soát): `slideAlong` (lướt dọc thân quái 2.75s) · `orbit` (xoay quanh combo, `cut:0.15` = đổi góc kiểu cắt)
  · `wormHold` (góc giun đứng yên 2s đọc tỉ lệ) · `birdToWorm` (nổ: góc chim → góc giun, 0.9s/shot) · `pushIn` (đẩy rất chậm vào mặt) · `whip` (lia giật, kèm `C.whipFx` trong screen)
  · `dollyZoom` (giữ cỡ nhân vật, nền giãn) · `chargeFollow` (lao theo đòn nhịp brake + khựng) · `scaleJump` (combo rất xa ↔ nắm đấm che khung ↔ xoay) · `mirror` (2 phe cùng bố cục, `flip`).
- **Nhịp** (đã đăng ký vào `K.EASE` → `ease:'holdSnap'`): `holdSnap` (giữ rồi bật) · `overshoot` (vượt rồi bật lại) · `brake` (hãm gấp); hàm tự chỉnh: `C.ease.holdSnapK(h)` …
- **Hiệu ứng** (gọi trong `screen(F,t)`, trả true khi đang chạy): `implode` (nền đen + chấm co lại 0.3s trước nổ) · `wipeBlob` (màu loang che kín ở giữa) · `wipeLeaves` (bóng lá quét, che kín ở giữa)
  · `speedTunnel` (đường hầm tốc độ trắng dần 0.8s) · `restBeat` (khoảng thở nền nâu + bóng lá 1.5s) · `whipFx` · `splitTint` (phủ màu 2 nửa) · `splitFace` (cho `def.panels`).
  `impact: C.negFrames([giây…], 0.07, 'inv', [đòn mạnh…])` = khung âm bản đúng 1 khung vẽ.
```js
const C=CineKit.cam, T={hit:2.0, boom:4.0};
shots: C.seq(C.chargeFollow(0,{d:0.5,hold:0.3}), C.scaleJump(0.8), C.birdToWorm(T.boom+0.3)),
impact: C.negFrames([T.hit], 0.07, 'inv', [T.boom+0.3]),
screen(F,t){ C.implode(F,t,T.boom); C.wipeLeaves(F,t,T.boom+2.0,0.2); C.restBeat(F,t,T.boom+2.1,1.5); },
```
## 🖌️ CineKitFx — hiệu ứng MANGA làm sẵn (js/vfx-manga.js, Ver 526, 9/11/2026, canvas 2D — chạy cả PC / Mac / xuất video offline)
`playCineKit` tự tải. Trong film dùng `const FX=window.CineKitFx;` (`CineKit.fx` gắn chậm ~20ms). Gọi trong `screen(F,t)`, toạ độ = đơn vị logic phim.
Tự kiểm + xem ảnh: `tools/x/vfx-manga-test.html`. Nguồn + khi nào dùng: `../meme-anime-lab/playbook/cong-thuc.md`.
- `FX.smear(F,img,x,y,w,h,{dx,dy,n,streak,lines})` — ảnh kéo thành VỆT SỌC khi đập / lao ((x,y,w,h) = vị trí đầu, (dx,dy) = đuôi vệt). ~10ms
- `FX.swirl(F,t,{cx,cy,r,colA,colB,colC,arms,speed})` — xoáy màu sau lưng lúc kết ấn / mở lãnh địa; vẽ TRƯỚC nhân vật. ~12ms
- `FX.halftone(F,{mode:'flat' hoặc 'luma',dot,col,paper})` — chấm manga phủ khung / vùng. 10–14ms
- `FX.mangaBW(F,{keep:'#2878ff',tol,scale})` — cả khung thành đen trắng, CHỈ GIỮ 1 màu nhấn của phe đang ra đòn; gọi CUỐI `screen`. ~22ms (nặng nhất, chỉ bật trong shot cần)
- `FX.blast(F,{x,y,z,t0,life,size})` — lửa nổ khối đặc viền đen → khói nâu (có `z` = điểm thế giới, xếp sâu cùng sprite). <1ms
- `FX.rimLight(F,img,x,y,w,h,{col,dir,dark})` — quái NGƯỢC SÁNG: khối tối + viền sáng (bỏ `dir` = sáng bao quanh, `dir:-90` = từ trên). ~11ms
(ms đo trên CPU trình duyệt chạy ngầm 1280×720 — chưa đo GPU thật.) Còn chờ: lưới biến dạng ảnh 2D thật (dẹt / thở / nghiêng) trong `vfx-gl`.

## Câu tả TƯ THẾ cho key (Claude tự vẽ: `tools/x/gpt-image.sh --ref <model sheet> --green`, skill `ve-anh-gpt`)
- Đoạn 2D anime: dùng khung câu lệnh skill `anime-2d` mục 3b, thay phần "NEW POSE" bằng câu tả bên dưới. Đoạn ảnh gốc: giữ "same photographic meme texture, NOT 3D".
- 1 tư thế / 1 ảnh. Cùng 1 phim nhắc lại đúng câu tả phong cách ở mọi lệnh; key sau lấy key trước / model sheet làm `--ref`. Thêm góc máy (low angle / over-the-shoulder / side view) đúng cột bảng keyframe.
Đoạn chung đặt CUỐI mọi lệnh (bản ảnh gốc; bản 2D bỏ câu "realistic photo look"): "IMPORTANT: it is a real cat with real CAT ANATOMY: four cat legs, round cat paws with paw pads, no human hands, no fingers, no human arms or legs, no human body. Keep exactly the same character, the same realistic photo look and the same dramatic anime-style rim lighting as the reference image. No energy effects, no smoke, no motion lines, no particles. Plain solid green background (#00FF00), no shadow on the background, no text, the whole cat fully visible, not cut off at the edges."
- THỦ THẾ: "full body, side view facing RIGHT/LEFT, in a calm fighting guard stance: low and balanced, both front paws raised loosely in front of its chest, ready."
- LẤY ĐÀ: "winding up for a strike: body coiled and twisted backward, weight on the back leg, one front paw pulled far back, the other paw forward to aim."
- RA ĐÒN: "in the middle of a powerful lunging paw strike: body stretched forward, back leg fully extended pushing off, one front paw thrust straight forward with claws out."
- TRÚNG ĐÒN: "just after being hit hard in the face: head snapped back, body bending backward, front paws flung up, one hind leg lifted off the ground."
- NÉ: "dodging an attack: ducking very low and leaning sideways, body almost flat to the ground, front paws touching the floor."
