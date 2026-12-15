# VIỆC DỞ: 10 trận chờ XUẤT TRÊN MAC (anh 15/12: "lưu tất cả các seed vào phần việc dở, tối t bảo mac làm") — chưa quay trận nào

Dò trên PC chiều 15/12 bằng code của bản có Troll Face dạng 3 giảm 20% dame. Phải `git pull --ff-only` trước khi quay.
⚠️ Đổi sân, hoặc sửa thêm bất kỳ meme nào trong bảng → seed ra trận khác, phải dò lại.
Trước khi quay mỗi trận: `node tools/x/sim.js <a> --vs <b> --seed N --n 1 --arena <sân> --cw 1620 --inject tools/x/tl-inject.js` trên Mac, ra ĐÚNG người thắng + giây trong bảng thì mới quay
(chưa thử seed PC trên Mac). Lệch → dò lại 10 seed trên Mac, lấy trận cùng kiểu.
Seed CHỌN của trận 2–10 đã chạy lại trên PC ở đúng cỡ quay 3K, ra y hệt. Trận 1 mới kiểm ở cỡ 360 và 720 (ra y hệt); cỡ 3K bị dừng 2 lần vì thiếu RAM, quay xong nhớ đối chiếu kết quả.

## Bảng chọn (tên file = "A vs B - Meme Battle")
| # | Trận | Khoá a / b | Seed | Sân | Thắng | Hạ gục | Máu còn | Kiểu | Điểm nhấn |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Flower Cat vs Drooling Cats | flowercat / droolingcat | **1** | space | Flower | 31.23s | **10** | Căng | cá mập ngoạm 2 lần (20.9s, 26.8s) · 30.5s hoa nở kết liễu lúc còn 10 máu |
| 2 | Gigachad vs Battle Cat | gigachad / battlecat | **10** | space | Gigachad | 21.27s | 223 | Lật kèo | 12.6s Bahamut · 14.3s Titan · 19.3s đang 223 / 840 mà vẫn thắng |
| 3 | Flower Cat vs Friend | flowercat / friend | **13** | noel | **Friend** | 21.80s | 212 | Friend thắng | hoa nở 4 lần · tắt đèn cắn 3 phát (9.8s, 16.3s, 21.6s), phát cuối kết liễu |
| 4 | Jotaro Cat vs Flower Cat | jotarocat / flowercat | **7** | space | Jotaro | 27.87s | 400 | Thường | The World 2 lần (3.9s, 11.6s) · 19.2s CHIÊU CUỐI |
| 5 | Jotaro Cat vs Sans | jotarocat / sans | **5** | noel | Jotaro | 12.77s | 1000 | Thắng dễ | 3.3s Gaster Blaster · 4.4s vào CHIÊU CUỐI dừng thời gian + ORA ORA |
| 6 | Jonin Cheems vs Morse Code Cat | samuraicheems / morsecat | **4** | noel | Jonin | 23.78s | 150 | Căng | 21.4s nhạc King of Hell + hình kiếm trên đầu · 22.5s lướt qua, tra kiếm, 23.5s chém kết liễu |
| 7 | Troll Face vs Boxing Cat | trollface / boxingcat | **10** | space | Boxing | 24.32s | **4** | Lật kèo | 17.5s hoá Trollge · 21s tóm quật, Boxing còn 4 / 290 · 24.1s DEATH PUNCH lật kèo |
| 8 | Bread Cat vs Jotaro Cat | breadcat / jotarocat | **4** | noel | Bread | 20.20s | 300 | Lật kèo | 11.8s ăn bánh, xoay · The World không cắt được · 17.8s hút hết vào xoáy → BIG BANG, Jotaro từ 1000 về 0 |
| 9 | Bruce Lee Cat vs Boxing Cat | bruceleecat / boxingcat | **1** | space | **Boxing** | 23.58s | 935 | Thắng dễ | DEATH PUNCH 17.6s + 21.1s |
| 10 | Bruce Lee Cat vs Nyan Cat | bruceleecat / nyancat | **13** | noel | Bruce Lee | 28.98s | 160 | Căng, vừa độ dài | cầu vồng vỡ 5 lần, WATAAA 13.6s |

- Trận 3 và 9: anh muốn Flower / Bruce Lee thắng nhưng dò 40 và 30 seed đều THUA. Anh chốt 15/12: "thua thì thôi, k cần giảm đâu" → giữ nguyên chỉ số, để Friend / Boxing thắng.
- Trận 10: căng nhất thật sự là seed **27** (Nyan thắng còn 40, lật kèo 28.8s từ 275 / 830) nhưng dài **43.77s**, quá mốc 28s. Anh muốn bản này thì quay seed 27.

## Seed dự phòng
- 1: seed 14 (29.02s, còn 160) · 2 (26.40s, còn 390) · 10 (26.27s, còn 610) · 8 (21.40s, còn 910, thắng dễ). KHÔNG dùng 3, 5, 7, 15 (Drooling thắng).
- 2: seed 3 (19.57s, còn 359) · 9 (21.65s, còn 315).
- 3: seed 19 (21.73s, Friend còn 281) · 34 (21.77s, còn 281).
- 4: seed 8 (27.88s, còn 400) · 2 (28.00s, còn 600) · 13 (27.75s, còn 600) · 25 (27.88s, còn 600) · 11 (35.53s, còn 131).
- 5: 10 seed gần như y nhau (12.5–12.8s, Jotaro còn 990–1000).
- 6: seed 3 (18.97s, còn 380) · 6 (20.80s, còn 290). ⚠️ Seed 10 ra KHÁC khi chạy ở cỡ 3K (17.92s, còn 450 thay vì 20.97s, còn 220) → quay xong phải đối chiếu kết quả. Morse thắng ở 1, 2, 5, 7, 8, 9.
- 7: seed 6 (24.38s, còn 279, lật kèo 8.8s) · 8 (23.67s, còn 216) · 7 (22.60s, còn 1000, thắng dễ). Boxing thắng 10/10.
- 8: seed 5 (23.07s, còn 400) · 6 (20.25s, còn 400) · 8 (17.63s, còn 800). Jotaro thắng ở 1, 2, 3, 7, 9, 10.
- 9: seed 8 (25.22s) · 17 (22.25s) · 18 (24.03s), Boxing đều còn 935.
- 10: seed 24 (27.48s, Bruce còn 420) · 35 (29.37s, còn 240) · 42 (41.33s, còn 20) · 31 (42.22s, Nyan còn 50, lật kèo) · 33 (37.42s, Nyan còn 120, lật kèo).

## Lệnh quay 3K trên Mac (từng trận một)
```
D="$HOME/Desktop/Meme Battles/Lô $(date +%d-%m)"; mkdir -p "$D"
q(){ caffeinate -i nice -n 5 node tools/render-match.js "out/$1.mp4" --a $2 --b $3 --seed $4 --arena $5 --w 1620 --ofps 60 --par 2 --inject tools/x/tl-inject.js; }
q "Flower Cat vs Drooling Cats" flowercat droolingcat 1 space
q "Gigachad vs Battle Cat" gigachad battlecat 10 space
q "Flower Cat vs Friend" flowercat friend 13 noel
q "Jotaro Cat vs Flower Cat" jotarocat flowercat 7 space
q "Jotaro Cat vs Sans" jotarocat sans 5 noel
q "Jonin Cheems vs Morse Code Cat" samuraicheems morsecat 4 noel
q "Troll Face vs Boxing Cat" trollface boxingcat 10 space
q "Bread Cat vs Jotaro Cat" breadcat jotarocat 4 noel
q "Bruce Lee Cat vs Boxing Cat" bruceleecat boxingcat 1 space
q "Bruce Lee Cat vs Nyan Cat" bruceleecat nyancat 13 noel
```
Quay xong: đối chiếu dòng kết quả với bảng → soát khung quanh điểm nhấn → chép vào `$D` tên `A vs B - Meme Battle.mp4`, báo giây hạ gục cho anh cắt, xoá bản trong `out/`.

## Đổi ngày 15/12
- Troll Face dạng 3 (Trollge): giảm 20% dame, vả 90 → 72, tóm quật 160 → 128.
- Flower Cat: hoa nở KHÔNG đứng hình trận · bỏ hồi 69 máu · Flowery thả hoa chỗ NGẪU NHIÊN, 3s / lần · hoa nở 200, hoa đá trúng địch 69.
- Jotaro Cat: ORA 50 / 50 / 50 · The World hô → đấm ~2.5s.

Anh xuất xong cả 10 trận thì xoá file này + dòng trỏ trong CLAUDE.md.
