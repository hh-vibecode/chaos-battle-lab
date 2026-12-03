> ⚠️ (03/12) Từ Ver 853 (văng theo dame) seed 283 KHÔNG còn ra DEATH PUNCH. Bản mới = **seed 110**, sân `blue`, quay bằng `render-match … --seed 110 --arena blue --thr 2 --lean 1` (đấm sớm 175 → DEATH PUNCH giây 22.4).
> Trận này `sim.js` ra KHÁC máy quay (vd seed 56) → phải dò bằng chính trình duyệt của máy quay, có vẽ (cw 360, ~30s / seed). Cảnh DEATH PUNCH ăn thêm ~3 GB bộ nhớ card hình: luôn thêm `--thr 2 --lean 1` kẻo ram-guard dừng.

# Trận Boxing Cat vs Evil Larry — seed 283 (anh chọn 30/11)

## Trận
- Kịch bản `LAB['lab-tran-larry-bx']` trong `tools/x/lab-video.js`: boxingcat vs evillarry · sân `xmas` · **seed 283** · KHÔNG can thiệp gì (không `force`).
- Lọc: quét 384 seed tự nhiên bằng `sim.js` (luật game có gỡ kẹt nảy NGANG mới, đã bỏ bẻ hướng melee) → 6 trận tự ra DEATH PUNCH (56, 97, 108, 154, 168, 283). Anh chọn **283 = ngắn nhất**.
- Diễn biến: 1 cú đấm sớm 175 · lướt 4 lần (2 / lượt tích) · DEATH PUNCH giây ~21.6 · Boxing Cat thắng, còn 1000/1000 máu.
- Windows đã quay: video **28.12s** (máy quay dừng 6.5s sau DEATH PUNCH) → `~/Desktop/Meme Battles/Lô 30-11/seed 283/`.

## ⚠️ Mac quay THỬ cho anh so — PHẢI dùng đúng kịch bản Lab
Đừng dùng `render-match.js --seed 283`: máy quay đó gieo ngẫu nhiên khác → ra TRẬN KHÁC (cùng lý do luật "không chọn seed bằng sim.js cho Meowl").
```bash
git pull --ff-only
node tools/x/lab-video.js lab-tran-larry-bx --w 1620 --h 2880 --fps 50 --kbps 60000 --no-upload   # bản gốc gần như không mất (~185 MB) → video/lab-tran-larry-bx.mp4
ffmpeg -y -i video/lab-tran-larry-bx.mp4 -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart \
  "$HOME/Desktop/Meme Battles/Lô $(date +%d-%m)/Boxing Cat vs Evil Larry.mp4"
```
- Soát: dài ~28.12s; DEATH PUNCH ~21.6s; trước đó đúng 1 cú đấm 175. Lệch → báo anh (trang Mac khác Windows).
- Quay xong xoá `video/lab-tran-larry-bx.mp4` (gitignore, nặng).
- Muốn đối chiếu với máy quay cũ của Mac thì có thể chạy thêm `render-match.js … --seed 283 --arena xmas` nhưng ghi rõ cho anh là TRẬN KHÁC.

## Vì sao bản Windows nhẹ hơn mà không xấu hơn (anh hỏi 30/11)
Quay bitrate cao 60 Mbps trong trình duyệt (WebCodecs) rồi cho x264 `medium` CRF 17 nén lại: 81 MB (24 Mbps cố định) → 54 MB, so cận khung vỡ sân gần như y hệt.
CRF chia dung lượng theo độ khó từng khung; x264 có khung B + dò chuyển động kỹ hơn bộ nén trong trình duyệt.

## Phim nối sau (anh tự ghép, KHÔNG tự nối)
`~/Desktop/Meme Battles/Larry TV.mp4` (js/film-larrytv.js) — khung đầu = khung cuối trận seed 283 (`assets/img/larrytv/LTV_TV_A.jpg`). Quay lại trận thì cập nhật LTV_TV_A.
