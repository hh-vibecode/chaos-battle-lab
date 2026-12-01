# Việc dở 01/12/2026 (phiên Mac) — bàn giao cho máy Windows

## ✅ (01/12 chiều, Windows) ĐÃ LÀM 2 mục dưới
- Mục 1 Gigacat: `gk_theme.mp3` = CẢ bản myinstants "gigachad-theme-music" 15.1s (0–5.2s y clip cũ), mờ dần 1.2s cuối · `loop=false` · `SND_LUFS.gk_theme=[-19.6,-8.2]` · giữ `Math.random()`.
  Kiểm bằng render-match --sim (seed 4 sân xmas): vẫn Gigacat thắng còn 140 (seed giữ nguyên), nhạc vào 11.35s, phát hết bài ~26.45s rồi thôi, hạ gục 28.13s. CHƯA quay lại video (chờ anh bảo).
- Mục 2 Bruce vs Guitar (combo +25, Guitar 12, `--song electricguitarcat=guitar_yousayrun`, sân xmas, 20 seed bằng render-match --sim trên Windows — seed 1, 2 khớp y số Mac):
  Bruce thắng 3/20: seed 6 (13.83s, Bruce còn 284) · seed 12 (18.37s, Bruce còn 34 — sát nhất) · seed 16 (13.82s, Bruce còn 336). 17 seed còn lại Guitar thắng.

## ✅ (01/12 chiều, Windows) làm thêm
- Quay lại 2 trận (anh bảo): Gigacat vs Ricardo Milos seed 4 (Gigacat thắng còn 140, nhạc không lặp, cuối video lặng ~2.3s lúc zoom) · Bruce Lee Cat vs Electric Guitar Cat seed 12 (`--song electricguitarcat=guitar_yousayrun`, Bruce thắng còn 34)
  → Windows `Desktop\Meme Battles\Lô 01-12\` (bản mở đầu cận). Bản gốc + .tl.json để ở `out/` tới khi anh duyệt.
- Tổ chức lại (anh chốt): Lab riêng ở repo meme-anime-lab (YouTube · Phim · Kho VFX, giao diện meme) · game bỏ nút Meme Cinema + VFX Lab · xoá Studio cũ · bỏ leaderboard tự động · kho VFX lên Cloudflare R2.
- 📌 PHIÊN MAC cần làm: (1) `git pull` CẢ 2 repo; repo meme-anime-lab để cạnh repo game (`~/Projects/meme-anime-lab`) — lab tự tìm `~/Projects/chaos-battle-lab`;
  (2) chép file khoá R2 từ PC (`D:\tools\kho-vfx-r2.txt`) sang `~/.config/chaos-battle-lab/kho-vfx-r2.txt` (anh tự chép, không qua chat / git);
  (3) mở Lab: `node lab/server.js` → http://localhost:8790. Studio cũ (`tools/x/studio.js`) đã xoá — nếu đang chạy nền thì tắt.

## (lịch sử) CHƯA XONG lúc bàn giao

### 1. Gigacat — nhạc sau khi hoá + âm cuối (anh chê: "âm cuối trầm, kéo siêu dài")
- Ver 818 (Mac) đổi `gk_theme` (clip 5.2s) sang LẶP tới hết trận (`_gkThemeStart`, `_gkThemeSfx`, tắt trong `stopAllBattleMusic`) → video quay ra âm cuối bị TRẦM + KÉO RẤT DÀI.
  Nghi nguyên nhân: `gk_theme` nằm trong `SND_MUSIC` → mix của render-match bám VỊ TRÍ nhạc (atempo); clip `loop=true` làm sai vị trí → bị kéo giãn. (Chưa kiểm chắc.)
- ANH MUỐN: KHÔNG lặp. Kiếm bản nhạc Gigachad (Can You Feel My Heart) FULL dài ~15–20s, phát 1 lần sau khi hoá, chạy tới hết (hết trận thì thôi).
  Ứng viên myinstants (chưa tải / chưa nghe): `/media/sounds/gigachad-theme-music.mp3` (nguồn của clip cũ, cắt 0–5.2s — có thể dài hơn) · `epic-gigachad-theme.mp3` · `gigachad-sound-theme.mp3` · `gigachad-theme-but-better.mp3` · `gigachad-theme_9XGvN9O.mp3`.
- Làm: thay `assets/audio/gk_theme.mp3` bằng đoạn 15–20s · bỏ `a.loop=true` trong `_gkThemeStart` · đo lại `SND_LUFS.gk_theme` · giữ `Math.random()` trong `_gkThemeStart` (để seed đã lọc giữ trận) · quay lại Gigacat vs Ricardo seed 4 rồi NGHE âm cuối.
- Meow thắng (`gk_meow_big` lúc `loop._koTimer===13`) đã phát đúng cao độ gốc (clone, `playbackRate=1`).

### 2. Bruce Lee Cat vs Electric Guitar Cat — anh muốn BRUCE LEE THẮNG, Guitar CHỈ chơi You Say Run
- Số hiện tại: Bruce combo **+25 / cú** (`KF_STEP=25`) · Guitar **12 dame / nốt** (`dmg:12` trong `_shootSonicWave`).
- Ép bài: `render-match … --song electricguitarcat=guitar_yousayrun` (sim.js cũng có `--song`). Bài `guitar_yousayrun` = file anh để ở Desktop/0. meme (metal cover, 47s).
- ⚠️ KHÔNG lọc seed trận này bằng sim.js: không có tiếng → Guitar không bắn nốt, clip Bruce Lee chạy theo tiếng → sim.js ra Bruce thắng 20/20 (sai hẳn). Dùng `render-match --sim` (Windows: lab-video có tiếng thật?).
- Kết quả render-match --sim (sân xmas):
  - combo +30, Guitar 15: Bruce thắng 6/20 (seed 2, 3, 6, 7, 13, 16 — trận 12–14s, sát nhất seed 7 còn 50 máu)
  - combo +20, Guitar 15: Guitar thắng 20/20
  - combo +20, Guitar 12: 7 seed đầu Guitar thắng hết (seed 6 Guitar còn 60)
  - combo +25, Guitar 12: mới chạy 2 seed (seed 1 Guitar còn 185 · seed 2 Guitar còn 25) → CHẠY TIẾP đủ 20 seed, báo anh bảng (seed · ai thắng · thời điểm 2 số lẻ · máu còn).

## ✅ ĐÃ LÀM 01/12 (Mac)
- Ver 813 Gigacat: sau khi hoá KHÔNG còn tiếng meow (chỉ meow sóng âm đầu trận + meow thắng); ném đá xong đợi 1.5s mới được bê (`GK_GRAB_AFTER_SLAB`).
- Ver 814 Meowl: lúc hát lông vũ BAY TỚI từ khắp nơi, cắm chi chít vào mép thân địch (tối đa 44), hết bài BUNG ra. Ảnh duyệt: out/review/meowl/.
- Ver 815 Summoner Cat: gọi mỗi 9s (lần đầu giây 3); quân chết → lần gọi kế sớm 2s; quân chết HOÁ VỤN hút về cuốn sách sáng.
- Ver 815 Bruce Lee Cat: bị khống chế (choáng / hard CC / bị bê) = ĐỨNG YÊN 1 khung + tạm dừng tiếng clip (`_kfCCCheck`, gọi ở đầu `_updateCore`).
- Ver 816 Meowl cú vồ 90 (trước 120). Thêm bài `guitar_yousayrun` vào danh sách Guitar.
- Ver 817 `render-match --song type=key`.
- Ver 819 Guitar 12 dame/nốt · sim.js `--song`.
- Battle Cat: bị dứt điểm trước mốc gọi là thua luôn — code đã đúng, ghi trong memes.md.
- Anh dặn (01/12): phần HẠ GỤC / cắt đuôi video KHÔNG đụng vào nữa — anh tự cắt video.

## 🎥 Video đã quay — `~/Desktop/Meme Battles/Lô 01-12/` (Mac)
- Drooling Cats vs Cat.exe (seed 5) — Cat.exe đầy máu bị lag văng ra ngoài rơi, Drooling thắng
- Drooling Cats vs Cat.exe (seed 16 hoa) — trận hoà (anh muốn xem thử 2 bản) · ✅ anh chốt 01/12: trận Drooling vs Cat.exe tính DROOLING THẮNG (history src anh)
- Gigacat vs Ricardo Milos (seed 4, Gigacat thắng còn 140) — bản Ver 818 BỊ LỖI âm cuối (mục 1) → quay lại sau khi sửa nhạc
- Holy Cat vs Meowl (seed 2, Meowl thắng còn 335, sau khi vồ còn 90)
