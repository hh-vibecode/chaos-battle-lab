# 📒 Sổ dame của bảng kết quả Commenter vs Memes (30/12/2026)

Anh: "hệ thống tính dame của cmt vs meme lâu chưa check lại, check lại vs update cho chuẩn nhất có thể".

## Luật tính (code: `_dlGhi` / `_dmgTu` / `_dlGiet` trong `js/game/51-chu-meme.js`, đo ở `Fighter.takeDamage`)
- **DEALT** = máu THẬT lấy của ĐỊCH (meme + quân triệu hồi). **TAKEN** = máu THẬT của mình bị mất.
- KHÔNG tính: phần dư của đòn kết liễu (99999, 6666…), đòn bị chặn / miễn nhiễm / khiên đỡ. Đánh trúng mình hay đồng đội: chỉ vào TAKEN của con ăn đòn, không ai được cộng DEALT.
- Dùng 1 mạng = mất trọn thanh máu cũ. Quân triệu hồi mất máu không vào TAKEN của chủ, trừ thân 2, 3 của CHÍNH meme đó (Crying Cat, Infinity Doge, Capybara).
- Quân / xe / phân thân / quân Summoner Cat đánh → công của CHỦ (kể cả chủ đã gục). Quân Summoner Cat không có dòng riêng trong bảng. Larry hoá meme khác vẫn giữ điểm.
- Buff +% dame của bánh quay áp cả lên quân triệu hồi địch (trước chỉ áp lên meme). Dame chuẩn (isTrue) vẫn không ăn buff như cũ.

## Thêm meme / skill mới
- Đòn của quân: truyền thẳng Fighter chủ, hoặc `{team,x,y,owner:chủ}` — đừng để `{team,x,y}` trơn (game phải đoán con đứng gần).
- Đòn cố ý để `attacker=null` (bẫy, lửa sàn, va tường) → gọi `_dmgTu(chủ)` ngay trước `takeDamage`.
- Giết thẳng `hp=0` không qua takeDamage → gọi `_dlGiet(con, chủ, làQuân)` TRƯỚC khi gán.

## Soát
`node tools/x/sim.js <commenter> --fan --vs all --n 1 --par 3 --inject tools/x/lab/so-dame.js --extra "__soDame()"` (thêm `--buff '{"dmgMul":1.25,"lives":2}'`; `--vs a+b+c` = 1 đội 3 meme). Mục `lech` phải rỗng.
Kết quả 30/12: trước sửa 194 kiểu đòn ghi lệch, sau sửa 0 (39 trận, đủ roster, 4 commenter). `ngoai` còn Infinity Doge tách thân, Bibilabu trả máu, Larry hoá hình = không phải dame.
