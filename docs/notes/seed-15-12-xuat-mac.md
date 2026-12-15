# Seed 3 trận chờ XUẤT TRÊN MAC (anh 15/12: "note hết seed vào, t xuất ra mac") — chưa quay trận nào

Dò trên PC ngày 15/12, sân `space`, SAU khi đổi Flower Cat + Jotaro (mục cuối). Phải kéo bản mới nhất (`git pull --ff-only`) rồi mới quay.
⚠️ Đổi sân, hoặc sửa thêm Flower / Jotaro / Drooling / Gigachad / Battle Cat → seed ra trận khác, phải dò lại.
Trước khi quay: chạy `node tools/x/sim.js <a> --vs <b> --seed N --n 1 --arena space` trên Mac, ra ĐÚNG người thắng + giây trong bảng thì mới quay (chưa thử seed PC trên Mac).

## Em (Claude) chọn
| Trận | Seed | Thắng | Hạ gục | Máu còn | Kiểu | Điểm nhấn |
|---|---|---|---|---|---|---|
| Flower Cat vs Drooling Cats | **1** | Flower | 31.23s | **10** | Căng | 19.6s cá mập ra; ngoạm 2 lần (20.9–21.9s, 26.8–27.8s); 30.5s hoa nở kết liễu lúc còn 10 máu |
| Gigachad vs Battle Cat | **10** | Gigachad | 21.27s | 223 | Lật kèo | 12.6s Bahamut · 14.3s hoá Titan · 19.3s đang 223 / 840 mà vẫn thắng |
| Jotaro Cat vs Flower Cat | **7** | Jotaro | 27.87s | 400 | Không lật kèo | 2 lần The World (3.9s, 11.6s) · 3 lần hoa nở · 19.2s CHIÊU CUỐI (cutscene + ORA ORA) |

## Seed dự phòng
- Flower vs Drooling: seed 14 (29.02s, còn 160, căng) · seed 2 (26.40s, còn 390) · seed 10 (26.27s, còn 610) · seed 8 (21.40s, còn 910, thắng dễ). Drooling thắng ở seed 3, 5, 7, 15 → KHÔNG dùng (anh muốn Flower thắng).
- Gigachad vs Battle Cat: seed 3 (19.57s, còn 359) · seed 9 (21.65s, còn 315, Titan muộn 18.1s). Cả 10 seed đều Gigachad thắng.
- Jotaro vs Flower, có chiêu cuối: seed 8 (27.88s, còn 400) · seed 2 (28.00s, còn 600) · seed 13 (27.75s, còn 600) · seed 25 (27.88s, còn 600) · seed 11 (35.53s, còn 131, căng nhất).

## Lệnh quay 3K trên Mac (từng trận một)
```
D="$HOME/Desktop/Meme Battles/Lô $(date +%d-%m)"; mkdir -p "$D"
caffeinate -i nice -n 5 node tools/render-match.js "out/Flower Cat vs Drooling Cats.mp4" --a flowercat --b droolingcat --seed 1 --arena space --w 1620 --ofps 60 --par 2 --inject tools/x/tl-inject.js
caffeinate -i nice -n 5 node tools/render-match.js "out/Gigachad vs Battle Cat.mp4" --a gigachad --b battlecat --seed 10 --arena space --w 1620 --ofps 60 --par 2 --inject tools/x/tl-inject.js
caffeinate -i nice -n 5 node tools/render-match.js "out/Jotaro Cat vs Flower Cat.mp4" --a jotarocat --b flowercat --seed 7 --arena space --w 1620 --ofps 60 --par 2 --inject tools/x/tl-inject.js
```
Quay xong: soát khung quanh điểm nhấn → chép vào `$D` tên `A vs B - Meme Battle.mp4`, báo giây hạ gục cho anh cắt, xoá bản trong `out/`.

## Đổi tối 15/12 (làm seed cũ hết dùng được)
- Flower Cat: hoa nở KHÔNG đứng hình trận nữa · bỏ hồi 69 máu · Flowery thả hoa xuống chỗ NGẪU NHIÊN, 3s mới có hoa mới (trước 2s) · hoa nở 200 dame, hoa đá trúng địch 69 (giữ). Đo vs Pop Cat: 1017 dame / 25s.
- Jotaro Cat: ORA thường 50 / 50 / 50 · The World từ lúc hô tới cú đấm còn ~2.5s (trước ~3.5s), tiếng `jt_spcall` nhanh 1.41×. Đo vs Pop Cat: 1038 dame / 25s.
- Jotaro dừng thời gian thì hoa + Flowery cũng đứng im.
- ⚖️ Sau khi đổi: Jotaro thắng Flower 25/25 → muốn Flower thắng Jotaro thì phải cân lại. Flower thắng Drooling 11/15.

Anh xuất xong cả 3 trận thì xoá file này + dòng trỏ trong CLAUDE.md.
