> ✅ (anh báo 30/11: đã làm hết) File này giờ chỉ là LỊCH SỬ — các mục ⏸️ / "chờ anh" bên dưới ĐÃ XONG, đừng báo lại.

# Việc dở 26/11/2026 (phiên Windows → anh làm tiếp trên Mac)

## 😼 Gigacat (tên cũ Gigachad Cat, anh đổi 26/11; key vẫn `gigachadcat`, Ver 757) — ĐÃ CÓ trong game, CHƯA DUYỆT XONG
- Code: khối `GK_*` / `_gk*` trong js/game.js (ngay trước khối Commander Cat). Ảnh: `assets/avatars/gigachadcat/` (mèo meme gốc vẽ lại phông xanh),
  `assets/img/gigachadcat/GK_STAND|LIFT|THROW|CARRY|SUPLEX.webp` (thân Gigachad KHỔNG LỒ do GPT vẽ dáng, nhuộm màu lông + ĐẦU MÈO MEME GỐC ghép bằng code — mặt không bị AI vẽ lại).
  Công cụ ghép: `tools/x/_ref/gk/pose.js` (gitignore — chỉ có trên máy Windows; muốn sửa ảnh trên Mac thì làm lại từ ảnh trong assets).
- Cơ chế (anh 26/11): dạng mèo bị đánh → meow trầm + sóng âm đẩy lùi, dame = 50% dame vừa nhận · ≤40% máu → hồi 25%, hoá Gigachad khổng lồ (meow dài, phát chậm 0.82) ·
  hồi chiêu 3s: địch sát bên → BÊ NGANG qua đầu → đổ người ra sau SUPLEX, địch DỐC ĐẦU cắm sàn (200, choáng 1s, nứt mặt sàn) · không ai sát → cúi cắm tay, nhổ 1 mảnh LỚP MẶT sàn (để hố lõi đá) ném đón đầu (150 vùng).
- ❗ CẦN LÀM NỐT:
  1. ✅ (Mac 26/11, Ver 761) **Cân bằng**: máu 3000→2400, bê quật 200→280, ném mảnh sàn 150→210 → trận 22–46s (như meme cũ, máu 3000 thì 40–60s),
     thắng Doge 6/10 · Ricardo 4/10 · Cheems 9/10 (`sim.js gigachadcat --vs doge,ricardo,cheems --n 10`).
  2. ✅ (Mac 26/11 đã chụp kiểm: bê ngang qua đầu → ngả ra sau → địch cắm đầu xuống sàn → choáng — đúng) **Soát hình lúc BÊ NGANG + dốc đầu cắm sàn** — `rotation` của địch trong draw khi `_gkHeld` (xoay 90° → 180° theo `_gkSpin`).
  4. 🔊 (Ver 761) THÊM: `gk_theme` = Can You Feel My Heart (Gigachad theme, myinstants, 5.2s) vang lên khi to xong hẳn · `gk_bell` = chuông WWE ding ding ding lúc suplex cắm sàn ·
     `gk_meow_long` nâng +21 dB (cũ -41.6 LUFS, game chỉ bù ×8 nên vẫn nhỏ). Cú quật giờ đi CUNG TRÒN quanh hông + 30% đầu giữ dáng bê → địch luôn bám tay.
     ❗ Anh nghe lại 5 tiếng `gk_*` (em không nghe được, chọn theo tên + phổ).
  5. ✅ Câu info: "Jawline first. Sigma second." (anh chọn 26/11).

## ⚖️ Chuẩn cân bằng mới (anh 26/11): dame gây ra trong 22–25s ≈ 1000–1200
- Công cụ: `tools/x/sim.js <meme> --dps --n 4` (bù nhìn bất tử, đi lại như meme thường, đánh lại 40/0.8s để kích chiêu phản).
- ⚠️ Bù nhìn hiện cho số THẤP hơn chuẩn: Doge 791 · Ricardo 733 · Gigachad 576 · Battle Cat 471 · Cheems 423. Cần chỉnh bù nhìn cho sát trận thật
  (vd đi chậm hơn / to hơn / đứng gần hơn) HOẶC chốt lại mốc theo bảng này với anh — chưa chốt.
- Battle Cat 471 → theo chuẩn mới là YẾU (thắng Doge ~55% nhờ triệu hồi + Cat God) — bàn với anh.

## 🤸 Luật mới: meme tương tác thì thân phải chuyển động tương ứng (anh 26/11, CLAUDE.md)
- ✅ ĐÃ RÀ (Mac 26/11): đọc mô tả skill 71 meme → 11 con nghi, chụp 16 khung / 0.3s mỗi con khi đấu Doge để xem tận mắt.
  ⚠️ SỬA LẠI (soát code 26/11 tối): 4 con từng ghi "thân đứng im" thật ra ĐỀU ĐÃ CÓ động tác — khung chụp 0.3s/lần lọt mất (động tác chỉ 0.3–0.5s):
    Cornelius ngả người mỗi lần phi chảo (`_cnThrowT`) · Stalin Cat lao người lúc quăng búa (attackAvatarTimer) · Slap Cat 3 khung giơ chân → vả · LeSunshine nhún / bật nhảy / vụt (`_lbSpPose`).
    → Ver 765: nhịp CHÀI của LeSunshine làm rõ hơn (khuỵu gối 10% + nghiêng người theo tay đón bóng + bẹp nhẹ mỗi nhịp). Rà kiểu chụp thưa KHÔNG tin được — phải soát code (`_atkPop`/pose) hoặc chụp dày lúc ép chiêu.
  ✅ Đã có chuyển động: Crunchy Cat (nhai), Cough Cat (khung ho), Kermit (nhiều dáng), Mechanic Cat (khung lắp), Dam Dam Didi (lắc đầu), Bread Cat (xoay),
     Gigacat, Cat.exe, Battle Cat, Doorbell Chud, Capybara, Alotta Dame Guy, Samurai Cheems.
  ❔ Chưa thấy được: Angry Cat (trong 5s chụp không phóng xích lần nào) — soát lại khi ép chiêu.
  Ghi chú: mọi đòn có đặt `attackAvatarTimer` đều tự có cú lao người chung (`_atkPop` trong updateJelly) — làm cho 4 con trên có thể bắt đầu bằng cách đặt cờ này lúc ném / vả.

## 🐱 Battle Cat + 💻 Cat.exe — ✅ Ver 759–760 (Mac): RƠI MẤT (lỗ Cat God / Cat.exe rơi vào vũ trụ) = teo CẢ CỤM (thân + vũ khí + thanh máu)
  về gần 0, cuối pha mờ hẳn, chết thì BIẾN MẤT không vỡ mảnh (anh 26/11) — `draw()` bọc `_drawBody()`, cờ `_fellAway` chặn `_fighterDeathFx`.

## 🏟️ Sân (Ver 755–756) — xong. ✅ Ver 763 (anh 26/11 tối): sân Biển sàn cát tối lại (ngang sân Cỏ) cho sóng / vòng trắng nổi; biển ĐỘNG: ngọn sóng bạc đầu gợn trôi ngang + nhấp nhô + nổi lên rồi tan, dải sóng lừng trôi từ chân trời vào, vệt lấp lánh dưới mặt trời (`_atSkyAnim` nhánh beach, ~0.35 ms/khung).

## ⏸️ Battle Cat làm lại (29/11, anh: "để lại tí làm sau") — patch + ảnh ở `docs/wip/battlecat-2911/`
- Anh duyệt hướng: BỎ mốc triệu hồi theo máu → VÍ TIỀN ¢ như game gốc (tự đầy theo giây + thêm khi phe nó gây dame), đủ tiền xuất quân theo giá:
  2 Macho → Titan Cat (~giây 11) → Bahamut Cat (~giây 17) → Wall Cat; mua hết thì bù Macho/Wall chết. CAT GOD khi máu < 100.
- Ảnh gốc từ wiki Battle Cats (API fandom `File:008_1.png` Titan, `File:025_1.png` Bahamut), tách nền rembg → `BTC_TITAN.webp`, `BTC_BAHAMUT.webp`.
- Code xong (ví tiền + UI dưới chân, Titan dậm đất vùng + hất lùi, Bahamut lao + 6 cú liên hoàn + bóng mờ), nhưng CHƯA CÂN: bản rate 100¢/s thắng sạch Huh / Azel / Gigachad 18/18 trong 14–24s.
  Bản cuối trong patch: rate 80¢/s, cắn 60, Titan 400 máu / dậm 60, Bahamut 300 máu / cú 16 — CHƯA sim. Làm tiếp: `git apply docs/wip/battlecat-2911/battlecat.patch`, chép 2 ảnh vào `assets/img/battlecat/`, sim tới ~50–60% vs Huh Cat, trận 20–28s.
