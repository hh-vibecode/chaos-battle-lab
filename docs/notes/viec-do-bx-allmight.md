# ✅ (Ver 810) Việc giao WINDOWS — Boxing Cat chất "All Might" (anh dặn 30/11 chiều, phiên Mac ghi lại)

Anh xem bản Mac quay trận Boxing Cat vs Evil Larry seed 283 (`~/Desktop/Meme Battles/Lô 30-11/Boxing Cat vs Evil Larry.mp4`, 28.12s, khớp bản Windows), rồi dặn 3 việc. Anh bảo **cho máy Windows làm**.

## 1. Nhạc You Say Run hết quá nhanh → phát tới khi tắt hẳn
- Lời anh: "nhạc của All Might hết nhanh thế, phát cho tới hết, cho tới khi dừng hẳn chứ".
- Nguyên nhân (đã đo): `assets/audio/bx_ysr_drop.mp3` chỉ dài **19.04s**, nhịp dồn ở **16.46s** (`BXD_DROP`), nên sau cú DEATH PUNCH chỉ còn **~2.6s nhạc**, và file **bị cắt cụt lúc nhạc còn to** (-9.5 dB ở 18.5s).
  Trong video seed 283: nhạc to từ 21.5s → hết file khoảng 24.5–25s → lặng hẳn từ 26s, trong khi máy quay chạy tới 28.12s.
- Cần: bản dài hơn có đoạn SAU nhịp dồn, kéo tới chỗ nhạc kết tự nhiên (hết câu nhạc hoặc fade dài). Nhạc phải phát tới hết, kể cả qua lúc hết trận
  (lưu ý `stopAllBattleMusic(true)` ở cuối màn zoom kết trận sẽ tắt `f._bxMus`; nếu bài dài hơn đoạn zoom thì phải giữ nó lại tới khi hết bài, và máy quay `lab-video.js` `stop` phải đợi nhạc tắt).
- Nguồn đã thử trên Mac:
  - myinstants "you say run" chỉ có bản 14–19s, bản nào cũng cụt (19.04s = bản đang dùng · 14.04s `untitled_kiFfuRT` to suốt, có thể là đoạn cao trào · 18.48s = `bx_ysr`).
  - YouTube bản đầy đủ: `iYZIUtDAFIw` "My Hero Academia OST - You Say Run" (3:52). Mac tải bị **403** (yt-dlp, client android_vr), Windows thử yt-dlp ở `D:\tools`.

## 2. Tiếng "Plus Ultra" (J-Dub) → tách giọng, giữ nhạc + hiệu ứng, gắn vào đòn đánh
- Nguồn anh gửi: https://www.myinstants.com/en/instant/all-might-plus-ultra-j-dub-889/ (18.0s, 44.1kHz stereo; to đều khoảng -20 dB từ 2s→15s, fade vào 0–2s, fade ra 16–18s).
- Lời anh: "tách voice cho t, xong nhét sound còn lại cho chuẩn vào đòn đánh" · "t vẫn muốn có sound effect, bỏ mỗi voice thôi".
  → Tách bằng AI (Demucs `htdemucs`: lấy `no_vocals` = nhạc + tiếng hiệu ứng, bỏ `vocals`). Windows: cài venv ở **ổ D** (`D:/tools/demucs-venv`, cache torch / model cũng để D), CPU là đủ cho clip 18s.
  Nghe lại phần còn lại: không được còn sót giọng (luật tim-sound: không giọng người trong tiếng hiệu ứng).
- Gắn vào đòn: canh để các cú nặng / nhịp to của phần còn lại rơi ĐÚNG lúc ra đòn (đo đỉnh, `SND_LUFS`, khai `AUDIO_SAMPLES` key mới kiểu `bx_pu_*`). Mỗi nhịp 1 tiếng, không chồng với tiếng đấm cũ < 0.15s.

## 3. Gồng từ xa + VFX lúc tích ≥800 → chất All Might
- Lời anh: "t muốn nó gồng từ xa, và VFX của nó lúc 800 trở lên cũng vậy, phải All Might một tí".
- Mình hiểu là: Boxing Cat **gồng lấy lực từ xa** (đứng cách đối thủ một quãng, gồng / tụ lực rồi mới lao vào đấm), và **từ mốc tích dame 800 trở lên** VFX của nó mang chất All Might
  (hơi nước bốc từ người, mắt sáng trong bóng tối của mặt, gió ép quanh nắm đấm, khí áp lực đè sân… — làm bằng code / shader theo skill `tao-vfx`, KHÔNG ảnh GPT, KHÔNG chép VFX meme khác).
  Thân phải có động tác tương ứng khi gồng (luật "tương tác thì thân phải chuyển động"). Chỗ nào chưa rõ ý (gồng ở mốc nào, lao vào hay đấm gió từ xa) → **HỎI anh trước khi làm**.
- Liên quan: khối `_bx*` / `BXD*` trong js/game.js, nhạc `_bxMusic` (mốc 1000 → `bx_ysr`), note DEATH PUNCH ở `docs/notes/memes.md` mục Boxing Cat.

## Xong thì
- Quay lại trận seed 283 (`tools/x/lab-video.js lab-tran-larry-bx`, xem `docs/notes/tran-bx-larry-283.md`), soát: tiếng gắn đúng đòn, nhạc phát tới khi tắt hẳn, VFX ≥800. Chụp khung VFX cho anh duyệt.
- ⚠️ Đổi diễn biến (gồng từ xa) có thể làm seed 283 ra trận khác → lọc lại seed tự nhiên, báo anh.

## ✅ ĐÃ LÀM (Windows 30/11, Ver 810)
- Nhạc: (anh 30/11 16h07) GIỮ bản myinstants 19s — anh chỉ cần ĐOẠN CAO TRÀO, bản dài 92.9s (YouTube) đã bỏ + xoá. Việc cần chỉ là cho file 19s phát HẾT, không bị cắt.
  Nhịp dồn đo lại theo biên độ mẫu: **16.49s** (BXD_DROP cũ 16.46 → nhạc bùng trễ ~30ms). Cú DEATH PUNCH kết thúc trận → `_bxFin`: nhạc phát tiếp qua hết trận (`_bxEndMus`, `stopAllBattleMusic(true)` giữ lại), ra menu / trận mới mới tắt.
  File 19s hết ~2.5s sau nhịp dồn → tắt hẳn trong video (máy quay chạy tới 6.5s sau cú đấm).
- Mốc cảnh theo LƯỚI PHÁCH (116.7 BPM, 514ms, phách 0 = toon 480): white 1508 · wave 1588 · still 2022 · boom 2537 · end 3565.
- "Plus Ultra" J-Dub: Demucs htdemucs (venv `D:/tools/demucs-venv`, CPU, torch ở `D:/tools/torch-home`) tách 2 lượt — lượt 3 dò lại còn giọng ≤ -82 dB. Cắt 3 file:
  `bx_pu_charge` (5–12.6s ầm dâng, phát 1 lần lúc vượt 800) · `bx_pu_smash` (cú va 12.81s, phách 2 thay se_super_hit) · `bx_pu_boom` (cú va 13.68s + đuôi, chồng lên BÙM).
- Nổ: `bx_boom` = myinstants super-explosion + nuke-bomb (-5 dB) trộn, KHÔNG khai SND_LUFS (phát nguyên -8.6 LUFS ≈ ngang nhạc; ep3_explode cũ bị kéo về -14 × 0.75 nên chìm). Sóng âm phách trước chỉ còn se_shockwave (bỏ kn_boom_low).
- Giữ lực ≥800 (`BX_HOLD`): khung 19 = BX_V_20 (anh chọn), đứng yên tới lúc đấm; bóng mặt + 2 mắt sáng (`_bxHoldPost`), hơi nước + gió hút + cầu khí nén ở nắm đấm (`_bxHoldFx`), sàn bị ép (`_bxHoldFloor`, lớp mặt sàn). Toạ độ đo lưới: mắt (0.609,0.388) (0.539,0.394), nắm tay (0.60,0.545).
- 🎲 Trận có seed giữ y hệt: playSample rút Math.random (lệch cao độ) → bỏ tiếng nào thì gọi `_sndRngKeep(key)` thay. Kiểm bằng sim.js seed 283: DEATH PUNCH cùng tick 1294 cũ / mới, số ngẫu nhiên cuối trùng.
- Chưa có: anh nghe lại các tiếng mới (em không nghe được, chọn theo số đo).
