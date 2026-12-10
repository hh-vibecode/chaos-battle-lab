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
  | Lửa + Nước | BONG BÓNG SÔI (anh 10/12, thay cột hơi): quả cầu NƯỚC bọc địch (to theo cỡ ảnh meme), nhấc lên TRÔI lơ lửng, khống chế cứng (`_wzBub` trong `_hardCC`, đứng hình, không ra chiêu), nước sôi ùng ục + bốc hơi mạnh dần ~1,6s rồi VỠ toé nước 210 (hiện ~155). |
  | Lửa + Đất | Thiên thạch từ vòng phép trên trời (270) + hố dung nham |
  | Nước + Đất | Bùn phủ TOÀN BỘ sàn 6s: địch đi + ra chiêu chậm 25% (`_slowTimer` chung của game), không cộng dồn |
- Dame đo 09/12: `sim.js wizardcat --vs popcat --immortal` ≈ 1140 / 25s (chuẩn 1000–1200).
- Đất+Đất chỉ 1/9 mỗi cặp → quay video: lọc seed hoặc `--inject` ép (luật 08/12 meme skill ngẫu nhiên).
- ⚠️ `addShake(str, dur)`: game tự LOÉ TRẮNG cả sân khi `dur > str−2` (độ sáng (str−5)/30) → giữ `dur ≈ str`; 09/12 lỡ để `addShake(24,40)` = loé trắng 63% suốt 18 nhịp.

## Hình ảnh
- Vòng phép: texture vòng phép trong kho Effekseer (NextSoft01 MagicCircle, tktk02 circle, NitoriBox — CC-0 / free) nướng 3 lớp màu theo nguyên tố bằng `tools/x/wz-circles.py` → `WZ_C_<el>_<o|m|i>.webp`, code xoay ngược chiều + mở dần.
- (anh 10/12 "skill to chưa đủ đẹp và lực" → "effect không cần căng, cần VFX lúc TUNG phép là chủ yếu, hạn chế nổ mẫu, nó xấu") BỎ nổ Effekseer + bản thử nổ mô phỏng Blender. Phép to giờ vẽ PHẲNG kiểu cel bằng code:
  - TUNG PHÉP (`_wzRelease`): đầu gậy loé sao 4 cánh màu phép + chùm vạch toả ngắn + vòng sóng dưới chân + thân dồn đẩy gậy tới (`_wzPose`). Explosion / thiên thạch / YSNP: sàn tối dần lúc hô (chỉ trong sàn).
  - Explosion: 3 vòng phép to, lõi lửa tụ, cột sáng giáng → vòm lửa phẳng mép lưỡi lửa (`fdome`) + vòng sóng sàn. Thiên thạch: đá to rơi chéo từ ngoài màn, đuôi lửa 4 lớp viền mực, bóng đổ to dần → vòm lửa đất. Sóng thần: 3 dải xanh bám mép sóng + bờm bọt răng cưa viền mực. Cột hơi: vũng sôi → cột mây cel trắng-hồng (không vượt mép trên sàn). Bùn: mép trào viền mực, tô phẳng 2 tông + vệt bóng ướt + bãi bùn văng. Vụ nổ / cột hơi che đầu → vẽ lại thanh máu (`_wzHpTop`).
  - File Effekseer cũ `assets/efk/wizardcat/` không còn dùng. Soát: `out/review/wizardcat-v2/`.
- (anh 10/12 tiếp: "làm lại VFX lúc va chạm, không xài nổ mẫu, mấy cái code m làm t không ưng, làm nó khác biệt, đừng xài lại vfx") VFX TUNG PHÉP + VA CHẠM giờ là
  KHỐI 3D PHÁT SÁNG dựng bằng Blender riêng cho Wizard Cat: `tools/blender/wz_impact.py --kind <loại>` → `tools/blender/fx_sheet.py --cols 7 --glow 0.6` → `assets/img/wizardcat/WZ_FX_<tên>.webp`
  (nền đen, game vẽ cộng sáng; máy ORTHO chéo 25° như góc sân; gốc va chạm ở 75% ô, ô = 3 đơn vị; `_wzSh(tên, x, y, U)` với U = px / đơn vị).
  - Tung phép (`cast_<fire|earth|water|steam|mud|gold>`, theo cặp `WZ_CAST_PAL`): ấn phép đứng bung ở đầu gậy + sao 4 cánh + ô chữ phép xoay. Thay sao / vạch tập trung / vòng chân vẽ code.
  - EXPLOSION `exp`: ấn phép trên sàn → 18 lưỡi lửa xoắn bung thành cột, ngả ra, bứt lên tan + tàn lửa. Thiên thạch `met`: loé trắng → vương miện mảnh dung nham + vết nứt sáng toả.
    Sóng thần trúng `spl`: vương miện tia nước. Bong bóng sôi: `bub_c` / `bub_h` = quả cầu nước LẶP (metaball, mặt phập phồng, bọt khí, hơi bốc; nguội → sôi đổi dần),
    nhuộm xanh meme bên trong bằng lớp multiply; vỡ `bpop` = khối nước metaball bung, rơi xuống sàn toé vòng + phụt hơi. (Cột hơi `stm` đã bỏ.) YSNP `ysnp`: lưỡi sáng chém xuống + ấn phép + tia nứt quạt theo hướng chưởng (lật theo hướng).
  - Đã BỎ code: vòm lửa `fdome`, sao `star`, vạch `focus`, cột mây `jet`, giọt `drop`. Còn vẽ code: sóng thần (dải sóng), bùn, đá / đuôi lửa thiên thạch, cột sáng Megumin.
- Tiếng: `assets/audio/wz_*.mp3` (YSNP, EXPLOSION, I cast Fireball, nước, xì xèo, đá, sụt, động đất, bùn, sóng, tụ phép).
- Soát nhanh: ép từng phép bằng `tools/x/match-shot.js … --do "<giây>:<js>"` (đặt `maxHp` cao trước để Wizard không chết giữa chừng).
