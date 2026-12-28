# Part 10 = Goobythisgoobythatgoobysteak — bàn giao cho phiên MAC (28/12/2026)

Anh chốt 28/12: **"goby đi, note lại hết nhé, tối t bảo mac nó dựng"**. Part 10 = Goobysteak (key `goobysteak`), cinarmeydan8407 lùi xuống Part 11.
Quy trình đầy đủ: skill `tap-commenter` (đọc hết trước khi làm, nhất là mục 1b + 3). File này chỉ ghi phần riêng của tập này.
Làm xong cả tập → xoá file này + dòng trỏ tới nó trong `CLAUDE.md`, sửa dòng 📍 trong skill.

## Đã xong trên PC (Ver 1152)
- Skill trong game: `js/game/73b-commenter-4-5.js` (phần `goobysteak`, các hàm `_gbs*`). Ảnh `assets/img/fan/gb_{gubby,evil,bare}.webp`, tiếng `gb_gub`, `gb_evil`.
- Ảnh comment `assets/fan-comments/goobysteak.png`, ảnh đại diện `assets/avatars/fan/goobysteak.jpg`: có sẵn trong repo.
- Đã chụp soát hình từng cơ chế, chạy thông trọn tập (máy bốc → bánh quay → trận → bảng kết quả), không lỗi JS.

## Skill (đối chiếu comment ở Part 4)
> "My ability is to spawn gubbies that explode on death dealing 95 dmg also do 50 damage per contact, and I also throw my glasses like badass cool guy,
> and add chances for the gubbies to evolve into evil gubby to deal twice dmg"

| Cơ chế | Số trong code | Ai đặt |
|---|---|---|
| Gubby chạm 50, chết nổ 95 | `GBS_HIT`, `GBS_BOOM` | Commenter |
| Evil gubby dame gấp đôi (100 / 190) | trong `_gbsEvolve`, `_gbsBoom` | Commenter |
| Thả 1 con / 3,5 giây, 120 máu, tối đa 5 con | `tick`, `GBS_HP` | Claude |
| 45% số gubby hoá ác sau 1 giây | `_gbsSpawn`, `_gbsEvolve` | Claude |
| Ném kính 3 giây / lần, bay đi rồi về, 70 dame | `GBS_GLASS` | Claude |

Cân bằng CHỈ được đổi dame + tầm (luật anh 25/11), không thêm đòn, không đổi nhịp.

## Sức mạnh đã đo
- Không buff, đánh Huh Cat + Popcat + Doge, 3 trận: 525 / 425 / 570 dame, sống khoảng 15 giây, thua cả 3. Đo lúc kính còn 45 dame; nâng lên 70 rồi KHÔNG đo lại kiểu này.
- Trọn tập có buff, seed 52, gặp Friend × Crying Cat × Driver Cat: thua, 27,4 giây, gây 1692 dame.

## CHƯA kiểm
- Chưa ai NGHE bằng tai 2 tiếng `gb_gub`, `gb_evil` (chỉ đo độ to + CLAP). Quay xong nghe lại đoạn gubby ra + hoá ác.
- Chưa quay 4K, chưa chạy trên Mac.

## Đối thủ: CHƯA CHỐT, hỏi anh 1 câu trước khi quay
Anh chưa chọn 3 con. Đề xuất của Claude: **Floppa × Unchill Guy × Sung Jin-Chad** (`floppa,unchillguy,sungjinchad`): cả 3 chưa từng có trong series, đều là meme mới làm.
Đã xuất hiện, tránh lặp: P9 Epic Sax Guy, Cat.exe, Scream Cat · P8 Doorbell Chud, Ninja Cat, Piano Cat · P7 Friend, Adolf Catler, Joninn Cheems ·
P6 Vampire Cat, Bongo Cat, Holy Angel Cat · P5 Pakistan Guy, Apple Cat, Fine Dog · P4 Spider Cat, Chill Guy, Bongo Cat · P3 Mewing Cat, Wet Cat, Bibilabu ·
P2 Crying Cats, The Void, King Cheems · P1 Hecker, Holy Cat, Driver Cat.
Đã chạy thử 2 seed trên PC với đúng 3 con này (lệnh chạy thông, có đủ buff của bánh quay):
- Seed 101 (+1000 máu, +25% speed, +25% dame, 1 mạng): thua, trận 14,3 giây, gây 1701 dame, 3 meme còn 48% máu.
- Seed 102 (không buff, 1 mạng): thua, trận 12,4 giây, gây 1190 dame, 3 meme còn 65% máu.
→ 3 con này KHOẺ, trận dễ ngắn và một chiều. Nói rõ cho anh khi hỏi; 10 seed vẫn không có trận căng thì đề nghị thay bớt 1–2 con bằng con hiền hơn.

Thắng hay thua: theo luật anh 03/12 (chạy 10 seed, lấy trận CĂNG NHẤT, không ép buff, thắng thua không quan trọng). P7, P8, P9 đều thua, nên nếu có seed
Goobysteak thắng mà cũng căng thì nói cho anh biết.

## Các bước trên Mac
```bash
cd ~/Projects/chaos-battle-lab && git fetch && git pull --ff-only
export NODE_PATH=$(dirname $(find ~/.npm/_npx -maxdepth 3 -type d -name playwright | head -1))
# ① thử 10 seed (bánh quay + trận), in bảng. Đổi --foes theo 3 con anh chốt. Dùng cùng --w với lúc quay.
nice -n 10 node tools/render-fan.js out/fan/goobysteak.mp4 --fan goobysteak --foes floppa,unchillguy,sungjinchad --sim 10 --max 150 --w 3840
# ② quay seed căng nhất, 4K, chạy nền + Monitor
nice -n 10 node tools/render-fan.js out/fan/goobysteak.mp4 --fan goobysteak --foes floppa,unchillguy,sungjinchad --seed <N> --max 150 --w 3840
# ③ soạn out/fan/goobysteak.edit.json theo out/fan/goobysteak.mp4.marks.json (mẫu docs/mau-edit/commenter-tanphamnhat969.edit.json), rồi dựng
nice -n 10 python3 tools/x/fan-edit.py out/fan/goobysteak.edit.json
```
Tên file marks: xem dòng công cụ in ra lúc quay xong. Seed dò trên PC không chắc ra y hệt trên Mac → dò lại trên Mac.

- Tên video: `Commenter vs 3 Random Memes - Part 10 (A x B x C)`, để ở `~/Desktop/#Meme Battles/`. Trước khi đặt tên, xem lại kênh: Part lớn nhất đã đăng lúc 28/12 là Part 9.
- Edit: ~3 meme, chỉ kiểu khung chèn riêng (`full`), KHÔNG dán đè, KHÔNG chèn sau `result_screen`, phần trận để nguyên.
  Không dùng lại meme của P8 + P9: i mean alright, rock eyebrow, oh hell nah grandpa, WTF, chipi chipi cat, shocked-surprised, scared dog, nnerrvous dog, mr incredible uncanny, laughing cat hehe, leo gif.
  Còn dùng được trong kho: emotional damage, john cena are you sure, sad hamster violin, bruh, owen wilson wow. Tiếng mở đầu đổi khác 2 tập trước.
- Soạn bảng chèn (giây · kết quả bánh · meme · chữ · tiếng) đưa anh duyệt trước khi dựng.
- Soát lúc quay xong: gubby có che thanh máu không, kính ném có bay về, mặt mất kính lúc kính đang bay, evil gubby đen dần từ chân lên.
- Đăng xong: trả lời comment của bạn ấy (kênh đã hứa "u r next" ngày 14/12) — anh tự trả lời.

## Hàng chờ sau Part 10
Theo thứ tự bảng anh duyệt 25/11: Part 11 = #4 cinarmeydan8407 (đã có trong game, key `cinarmeydan`) · #6 jamesxyruzsagayno9734 (nháp `docs/notes/commenter-6-cho.js`) ·
#7 00haiderwashacked · #8 PrincejoshEstoperez-u6r · #9 CoconutGolden · #10 X_x_Z-4-C-K_x_X · #11 Ar-mx5oq · #12 annasychla6084 · #13 ewilsonIsfluffyman ·
#14 francescLinares-s6y2w · #15 aneslagha-bruh · #16 zarkoficial-g6w · #17 raulramos5000 · #18 RicharRomerRocaJustinian-kv9fw · #19 សួងតិចឡុង ·
#20 RaikhanYERMESHEVA-o7j · #21 Realsynth · #22 jmx4245 · #23 fantomnightmare2735 · #24 TheunknownYT160. Sau đó tới 13 người xin mới ở Part 7–9 (tên trong skill `tap-commenter`).
