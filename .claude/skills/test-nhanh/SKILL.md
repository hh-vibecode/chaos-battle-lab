---
name: test-nhanh
description: TEST NHANH / DÒ SEED 1vs1 — giả lập hàng chục trận bằng đồng hồ ảo (~1s thật / trận), cùng lõi với render-match nên seed nào ra kết quả gì thì quay ra đúng trận đó. Ra bảng thắng/thua + giây + máu còn + LẬT KÈO. Mac + Windows, chỉ cần Node + Edge/Chrome. Dùng khi thêm meme mới, đổi chỉ số, anh hỏi "con này mạnh/yếu không", hoặc dò seed trước khi quay.
---

# Test nhanh + dò seed (`tools/x/sim.js`, viết lại 03/12/2026)

## Lệnh
- Mac: `node tools/x/sim.js <meme> --vs a,b,c --n 10`
- Windows (bash): `ELECTRON_RUN_AS_NODE=1 "/d/Microsoft VS Code/Code.exe" tools/x/sim.js <meme> --vs a,b --n 10`
- `--vs all` cả roster · `--n` số seed mỗi cặp · `--seed 11` seed bắt đầu · `--max 90` giây ảo tối đa
- Dò seed để QUAY: đưa CÙNG tham số sẽ dùng khi quay — `--arena xmas` · `--song electricguitarcat=guitar_yousayrun` · `--inject tools/x/tl-inject.js`
- `--par 2` chạy 2 trận cùng lúc · `--draw` vẫn vẽ (để soát; mặc định tắt vẽ, logic trận y nguyên)
- ⚠️ (30/12) KHÔNG chạy 2 lệnh `sim.js` CÙNG LÚC: chúng dùng chung 1 trình duyệt ngầm (cổng 9456), lệnh xong trước tắt luôn trình duyệt → lệnh kia đứng chờ mãi, tưởng game treo. Cần nhanh thì 1 lệnh + `--par 2`.
- `--extra "<js>"` in thêm số liệu cuối trận, vd `"JSON.stringify([_matchStats[0].dmg,_matchStats[1].dmg])"` · `--force "<js>"` chạy ngay sau START (ép trạng thái — trận không còn tự nhiên)
- Đo dame: `--immortal` (cả 2 vô hạn máu, 25s) · `--dps` (bù nhìn bất tử). Chuẩn ~1000–1200 dame / 22–25s.
- Xong là tự tắt trình duyệt ngầm (`--keep` để giữ; tắt tay: `sim.js --stop`).

## Vì sao giờ dùng được để chọn seed (trước 03/12 thì KHÔNG)
- Chạy chung lõi `tools/x/match-core.js` với render-match: đồng hồ ảo, tiếng chạy theo đồng hồ ảo (meme nhạc dò nhịp đúng), cùng khổ khung 360, cùng sân, cùng trí nhớ Morse Cat.
- Mỗi seed 1 tab mới (bản cũ chạy nối nhiều trận trên 1 trang → dính trạng thái, Meowl ra trận khác).
- Trang mở ở chế độ nhẹ `index.html?lean=1` (js/boot.js): chỉ nạp phần thiết yếu + 2 meme vào trận, không nạp sẵn ~190 tiếng chung. Trận đòi ảnh của nhóm chưa nạp → tự chạy lại seed đó với đủ ảnh.
- Edge chạy kèm cờ bớt dịch vụ nền: cả trình duyệt ~500 MB (bản cũ / render-match đầy đủ ~2 GB).
- Đã so với render-match --sim (03/12): 13/13 trận khớp từng số (Huh Cat, Meowl, Guitar ép bài, Perry), nhanh hơn ~7–13 lần.

## Đọc kết quả
- Mỗi dòng: `seed · ai thắng · giây (2 số lẻ, như render-match --sim) · máu còn · 🔄 LẬT KÈO <giây>: <con thắng> <máu> / <con thua> <máu>`.
- Cuối: bảng ĐỀ CỬ — lật kèo lên đầu (con thắng từng kém > 200 máu ở giữa / gần cuối trận, anh 03/12), rồi trận sát (con thắng còn ít máu nhất). Báo anh theo luật CLAUDE.md (seed · thắng · độ dài · máu · điểm nhấn · lật kèo), anh chọn rồi mới quay.
- ⚖️ (anh 15/12) Bảng đề cử của công cụ chỉ xếp lật kèo + trận sát → TỰ nhặt thêm ≥1 seed THẮNG DỄ (con thắng còn ≥50% máu, không lật kèo, vẫn có điểm nhấn): khoảng 20% số trận quay phải là thắng dễ cho tự nhiên, đỡ cảm giác dàn xếp. Ghi cột "KIỂU" trong bảng báo anh (luật đầy đủ ở CLAUDE.md, mục Leaderboard).

## Chuẩn cân bằng
- Huh Cat (`huhcat`) là thước đo thắng-thua (thay Doge, anh 29/11). Đo dame: đấu Popcat `--immortal --n 6`.
- Chỉ đổi SỐ (dame, máu, hồi chiêu, tầm), giữ cơ chế người thiết kế viết. Số đã đổi → ghi docs/notes/memes.md.

## RAM
- Ngân sách 5 GB (anh 03/12): ram-guard dừng khi RAM trống tụt quá (lúc bắt đầu − 5 GB), sàn cứng 800 MB; bộ nhớ ảo trống < 3 GB cũng dừng.
- Chỉ 1vs1. 2vs2 / Last One Standing vẫn dò bằng render-match / render-duo. Cần chụp hình thì dùng skill `chay-thu`.

## ⚠️ Lệch sim ↔ quay (10/12)
- Trận có **Depressed Cat** (mưa / bão, Shinra / Chibaku) ra KHÁC lúc quay: seed 17 vs Boxing dò ra Chibaku còn 130 máu, quay ra Shinra còn 380; seed 1 vs Giant Friend dò 100 máu, quay 300. Nghi phần VẼ có `Math.random` (sim tắt vẽ).
  Các trận khác cùng lô (Larry, Wizard, Mlem, Nyan) khớp từng số. → Cần đúng chiêu kết của Depressed thì quay kèm `--inject tools/x/lab/steer-dp-chibaku.js` (chiêu bốc ngẫu nhiên, luật 08/12 cho ép), và soát khung sau khi quay.
- (12/12) **2 đấu 1 Battle Cat + Summoner vs Giant Friend** cũng lệch: seed 24 dò (cả `--simw 360` lẫn `1620`) ra GF thắng, quay 3K ra đội kia thắng; ở lần dò 1620 cảnh vỡ sân (pha `shat`) dài 4.6s thay vì 2.7s → nghi nguồn lệch nằm quanh cảnh vỡ sân / quân triệu hồi. Seed 26, 29 quay khớp. Quay xong LUÔN đối chiếu dòng "kết quả" với bảng dò, lệch thì xoá video + báo anh.
- Wizard Cat vs Duolingo (12/12): seed 5 / 6 chạy 2 lần ra khác nhau (seed 6 lật ngược người thắng), seed 12 ổn định → ưu tiên seed chạy lại 2 lần vẫn ra giống nhau.
- (12/12) Nguyên nhân hay gặp của lệch dò ↔ quay: LOGIC đọc dữ liệu từ phần VẼ (khung đã vẽ, cỡ ảnh, camera). Cách bắt: ghi trạng thái từng tick ở 2 cỡ `--cw 360` / `--cw 1620` (inject + `--extra "__director()"`), tìm tick đầu tiên tách nhau, rồi gắn bẫy setter `vx`/`x` lên con bị lệch để in stack (đã bắt được Wizard `_wzPaw` → `_wzVis`).
