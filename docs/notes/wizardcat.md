# Wizard Cat — ma thuật nguyên tố (anh chốt 09/12, ĐÃ LÀM — js/wizardcat.js)
Ảnh gốc: anh tải về Desktop 09/12 (`fozzie-fat.gif` đứng + `spell-cat-ai.gif` niệm phép, 220px mờ) → GPT vẽ lại nét (wiz-base, wiz-cast) → `assets/img/wizardcat/WZ_IDLE|WZ_CAST.webp` (thân căn giữa khung; CAST cao hơn 757/640 → vẽ ×1.183).

## Cơ chế
- Pháp sư đánh xa, giữ khoảng cách. Thân có động tác khi niệm (ngả người, dồn tới khi phép bay ra).
- Phép nhỏ mỗi ~1,8s (`WZ.EVERY` 108 nhịp), nguyên tố NGẪU NHIÊN Lửa / Nước / Đất, mỗi nguyên tố 1 VÒNG PHÉP riêng dưới chân:
  - Lửa: bắn 1 QUẢ CẦU LỬA đơn giản (95 dame, bám mục tiêu nhẹ) — tiếng "I cast Fireball".
  - Nước: HỒI 70 máu — vòng xanh dưới chân, nước xoắn dâng quanh người.
  - Đất: 1s TỤ khối đá từ ~13 mảnh (ô Voronoi của ảnh `WZ_ROCK`) bay từ sàn về ráp lại, đường nối loé vàng lục → bắn (115 dame + đẩy lùi + khựng 6 nhịp). Mảnh vỡ văng = mảnh của chính ảnh đá.
- Mỗi phép nhỏ → 1 viên NGỌC nguyên tố dưới chân. Đủ 2 viên → xoáy HOÀ thành 1 viên to → phép to theo cặp:
  | Ngọc | Phép to |
  |---|---|
  | Đất + Đất | YOU SHALL NOT PASS (anh 09/12): hô ~3,3s → "PASS!" CHƯỞNG mạnh xuống sàn (thân dồn xuống chúi tới) → SÓNG XUNG KÍCH hình cung lao về phía địch (ngắm lại đúng lúc chưởng), quét trúng 220 dame + bật lùi → VẾT NỨT bám sau sóng, sụt rộng dần thành vực không đáy tới mép sàn, ở lại hết trận, không ai đi qua. Hình vết nứt = kiểu vết xẻ Excalibur của Maxwell (anh 09/12 "cho to ra"): mép răng cưa thon 2 đầu, lộ thành vực phía xa, nứt nhánh; tông ĐÁ ĐẤT + đáy đen (không dung nham). 1 lần / trận, lần 2 = 3 khối đá (ROCK BARRAGE). |
  | Lửa + Lửa | "EXPLOSION!" (giọng Megumin): 3 vòng lửa xếp tầng trên đầu địch → cầu lửa rơi → nổ Effekseer (300 dame) + hố cháy |
  | Nước + Nước | Sóng thần chạy ngang sân, cuốn địch về mép (190) |
  | Lửa + Nước | CỘT HƠI SÔI vẽ code phụt từ sàn (120) + BỎNG HƠI 20 / 0,5s trong 3s: ửng hồng + hơi trắng bốc, KHÔNG lửa (anh 09/12). Bản Effekseer ToonWater đã bỏ (ra khối chữ nhật xanh). |
  | Lửa + Đất | Thiên thạch từ vòng phép trên trời (270) + hố dung nham |
  | Nước + Đất | Bùn phủ TOÀN BỘ sàn 6s: địch đi + ra chiêu chậm 25% (`_slowTimer` chung của game), không cộng dồn |
- Dame đo 09/12: `sim.js wizardcat --vs popcat --immortal` ≈ 1140 / 25s (chuẩn 1000–1200).
- Đất+Đất chỉ 1/9 mỗi cặp → quay video: lọc seed hoặc `--inject` ép (luật 08/12 meme skill ngẫu nhiên).
- ⚠️ `addShake(str, dur)`: game tự LOÉ TRẮNG cả sân khi `dur > str−2` (độ sáng (str−5)/30) → giữ `dur ≈ str`; 09/12 lỡ để `addShake(24,40)` = loé trắng 63% suốt 18 nhịp.

## Hình ảnh
- Vòng phép: texture vòng phép trong kho Effekseer (NextSoft01 MagicCircle, tktk02 circle, NitoriBox — CC-0 / free) nướng 3 lớp màu theo nguyên tố bằng `tools/x/wz-circles.py` → `WZ_C_<el>_<o|m|i>.webp`, code xoay ngược chiều + mở dần.
- Effekseer (chỉ phép TO): `assets/efk/wizardcat/Explosion.efk` (tktk01 Fire3), `MeteorBurst.efk` (tktk01 Fire7). Effekseer Windows: `D:\tools\effekseer`; chụp thử `tools/efk/shoot.js` (`EFK_CAM` đổi góc máy).
- Tiếng: `assets/audio/wz_*.mp3` (YSNP, EXPLOSION, I cast Fireball, nước, xì xèo, đá, sụt, động đất, bùn, sóng, tụ phép).
- Soát nhanh: ép từng phép bằng `tools/x/match-shot.js … --do "<giây>:<js>"` (đặt `maxHp` cao trước để Wizard không chết giữa chừng).
