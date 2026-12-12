# Wizard Cat — ma thuật nguyên tố (anh chốt 09/12, ĐÃ LÀM — js/wizardcat.js)
Ảnh gốc: anh tải về Desktop 09/12 (`fozzie-fat.gif` đứng + `spell-cat-ai.gif` niệm phép, 220px mờ) → GPT vẽ lại nét (wiz-base, wiz-cast) → `assets/img/wizardcat/WZ_IDLE|WZ_CAST.webp` (thân căn giữa khung; CAST cao hơn 757/640 → vẽ ×1.183).

## Cơ chế
- Pháp sư đánh xa, giữ khoảng cách. Thân có động tác khi niệm (ngả người, dồn tới khi phép bay ra).
- Phép nhỏ mỗi ~1,8s (`WZ.EVERY` 108 nhịp), nguyên tố NGẪU NHIÊN Lửa / Nước / Đất, mỗi nguyên tố 1 VÒNG PHÉP riêng dưới chân:
  - Lửa: bắn 1 QUẢ CẦU LỬA (95 dame, bám mục tiêu nhẹ). (anh 11/12 "Fireball quá bé") khối lửa TO (`WZ.FIRE_R` 17 đv ≈ nửa thân meme). (anh 11/12 "vừa sửa xấu quá, làm lại hết bằng blender") giờ là SHEET BLENDER `tools/blender/wz_spell.py`: khối 3D tô cel 4 lớp (nhân trắng → vàng → cam → đỏ sẫm) + lưỡi lửa xoè quạt + tàn lửa — `fb_fly` (bay, xoay theo hướng) · `fb_hold` (tụ trong tay, lửa bốc lên) · `fb_hit` (trúng: loé + lưỡi lửa bung, KHÔNG vòng sóng). Sheet lửa ghép `fx_sheet.py --solid` + vẽ THƯỜNG (cộng sáng làm cam/đỏ pha sân tím thành hồng bệch).
  - Nước: (anh 11/12, THAY hồi máu) bắn 3 TIA BĂNG hình QUẠT (giữa ngắm thẳng địch, 2 bên lệch ±0.34 rad), bay thẳng không bám, mỗi tia 20 dame + CHẬM 25% đi + ra chiêu 2s (`_slowTimer` chung → game tự ửng xanh + bông tuyết, không vẽ thêm). Mũi băng = sheet Blender `ice_fly` (tinh thể 6 mặt tô cel viền mực, xoay quanh trục + sương + vạch gió; còn trong tay thì cắt bỏ vệt gió), vỡ = `ice_hit` (sao loé + mây sương + mảnh băng văng ngược hướng bay). Code vẽ tay `icebit` / `pop` đã bỏ. Lúc niệm 3 mũi mọc dần ở tay, xoè sẵn hình quạt.
    Dame mỗi tia: thử 45 → sim 1595/25s, 30 → 1393; bản cũ (trước 11/12) đo lại = 1244 → chốt 20 cho bằng mức cũ (CHƯA chạy sim lại sau khi hạ 20 vì đã dùng 12 trận, quá trần 10).
  - Đất: 1s TỤ khối đá từ ~13 mảnh (ô Voronoi của ảnh `WZ_ROCK`) bay từ sàn về ráp lại, đường nối loé vàng lục → bắn (115 dame + đẩy lùi + khựng 6 nhịp). Mảnh vỡ văng = mảnh của chính ảnh đá.
- Mỗi phép nhỏ → 1 viên NGỌC nguyên tố dưới chân. Đủ 2 viên → xoáy HOÀ thành 1 viên to → phép to theo cặp:
  | Ngọc | Phép to |
  |---|---|
  | Đất + Đất | YOU SHALL NOT PASS (anh 09/12): hô ~3,3s → "PASS!" CHƯỞNG mạnh xuống sàn (thân dồn xuống chúi tới) → SÓNG XUNG KÍCH hình cung lao về phía địch (ngắm lại đúng lúc chưởng), quét trúng 220 dame + bật lùi → VẾT NỨT bám sau sóng, sụt rộng dần thành vực không đáy tới mép sàn, ở lại hết trận, không ai đi qua. Hình vết nứt = kiểu vết xẻ Excalibur của Maxwell (anh 09/12 "cho to ra"): mép răng cưa thon 2 đầu, lộ thành vực phía xa, nứt nhánh; tông ĐÁ ĐẤT + đáy đen (không dung nham). 1 lần / trận, lần 2 = 3 khối đá (ROCK BARRAGE). |
  | Lửa + Lửa | EXPLOSION: 3 vòng lửa xếp tầng trên đầu địch → cột sáng → cột lửa Blender (300 dame) + hố cháy. (anh 11/12) BỎ giọng Megumin → tiếng tụ phép `wz_charge` + lửa bùng `burn_loop` + vút; câu hô cũ kéo 2,3s nên rút lấy đà còn 1,6s (`EXP_HIT` 138→96) cho đúng nhịp dồn dập |
  | Nước + Nước | Sóng thần chạy ngang sân, cuốn địch về mép (200, anh 11/12); sóng lướt qua phe mình (cả Wizard) HỒI 100 (anh 11/12) |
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
- Tiếng: `assets/audio/wz_*.mp3` (YSNP, nước, xì xèo, đá, sụt, động đất, bùn, sóng, tụ phép, `wz_ice` băng vỡ = cắt se_glass 0.33s nâng giọng ×1.35).
  ⛔ (anh 11/12) KHÔNG lồng GIỌNG cho skill, chỉ tiếng hiệu ứng — RIÊNG YOU SHALL NOT PASS giữ giọng. `wz_icast` / `wz_explosion` (giọng) còn file + khai báo nhưng KHÔNG phát nữa.
- (11/12) Phép to phủ lên đầu địch (vòng phép Explosion, sóng thần) → `_wzHpTop` vẽ lại thanh máu nổi trên suốt lúc phép to chạy (trước đó sóng thần làm thanh máu chìm mờ, lõi lửa Explosion đè thanh máu).
- Soát nhanh: ép từng phép bằng `tools/x/match-shot.js … --do "<giây>:<js>"` (đặt `maxHp` cao trước để Wizard không chết giữa chừng).

- (anh 12/12) YSNP: vết nứt lan TỚI MÉP SÂN → XUYÊN QUA VIỀN: khoét khe hở răng cưa trên viền (`_gcEdgeGap` trong js/game.js, hẹp hơn vết nứt) + vết nứt được vẽ TRÀN qua dải viền đúng chỗ thoát ra (`C.ex`, clip trong `_wzDrawFloor`) + mảnh đá viền văng (`_wzChasmEdge`). (Thử đóng dấu đá Blender `_gcEdgeBreak` → sân noel thành dải trắng nhạt, không giống khe → bỏ; `_gcEdgeBreak` vẫn có thêm cạnh dưới `'b'`.) Lúc HÔ (3.3s): MIỄN KHỐNG CHẾ + đẩy lùi (`f._wzYsImm` → `_ccImmune()` trong js/game.js: `_hardCC` bỏ qua, Troll Face không nuốt, Trollge không tóm, choáng = 0, ghim chỗ đứng) + KHIÊN 300 máu (`f._wzShield`, ăn đòn trước, hiện đoạn xanh nhạt trên thanh máu), chưởng xuống là mất cả 2. Wizard to thêm 5% (size 48 → 50.4). Quay video: `--inject tools/x/lab/steer-wz-ysnp.js` = YSNP ở chiêu lớn THỨ 2 (chiêu đầu ngẫu nhiên).
- ✅ (12/12) ĐÃ SỬA lệch dò ↔ quay: điểm bắn phép (`_wzPaw`) đọc khung ĐÃ VẼ (`_wzVis`, nhún theo ảnh, đổi theo độ phân giải, sim tắt vẽ) → viên đá bay lệch 1° → cả trận rẽ khác. Logic giờ dùng `_wzPaw(f, true)` công thức cố định. Đã soát: 360 / 1620 / bật vẽ ra giống hệt từng tick. LUẬT: logic trận KHÔNG đọc gì từ phần vẽ.
- (anh 12/12) Lòng vực YSNP = LỖ SÀN thật (`C.hole` → `_wzFloorHoles` → `_floorHoleFns`): sàn + viền + dây đèn không vẽ trong lỗ, nền thật tự lộ. Đã bỏ: tô đen, `_skyRepaint` (anh: "đừng tô nền giả").
- (anh 12/12) Buff: phép nhỏ +5% (vẫn thua Troll Face 20/20) → rồi +5% TOÀN BỘ phép: lửa 105 · băng 22 · đá 127 · Explosion 315 · bong bóng 220 · thiên thạch 284 · sóng thần 210 · YSNP 231 · mưa đá 100. Gặp Troll Face: thắng 3/10.
- (anh 12/12) Khiên YSNP hiện rõ: đoạn XANH trên thanh máu (nối sau máu) + số trên đầu = máu + khiên (xanh nhạt), đòn vẫn hiện số / nháy / văng như thường (khiên ăn ở bước trừ máu trong _takeDamageCore). KHIÊN ĐÁ NHỎ trước mặt (anh: "không làm shield phép quanh người, shield nhỏ thôi, bị đánh nứt dần và vỡ"): tấm đá tròn dẹt (ảnh đá Blender) phía đối thủ, vết nứt lan theo khiên mất (`_wzArmorDraw`), hết khiên / chưởng xuống → vỡ 9 mảnh rơi (`_wzArmTick`, tính ở tick → không xáo seed).
- (anh 12/12 "nổ effect và sụp cùng lúc") YSNP: cả đường nứt sụp ~0.08s ngay lúc chưởng cùng cú nổ (YS_WAVE 22→5, YS_LAG 5→0, mở rộng 16→8 tick).
