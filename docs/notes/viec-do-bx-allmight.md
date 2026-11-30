# ⏸️ Việc giao WINDOWS — Boxing Cat chất "All Might" (anh dặn 30/11 chiều, phiên Mac ghi lại)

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
