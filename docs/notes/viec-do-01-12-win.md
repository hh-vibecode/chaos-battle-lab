# Việc dở 01/12/2026 (phiên Windows, tối) — bàn giao cho máy Mac làm nốt

## ✅ ĐÃ XONG (Ver 822–825)
- Game chỉ còn đánh nhau: Meme Cinema + VFX Lab chuyển sang LAB RIÊNG repo `meme-anime-lab` (`lab/server.js`, http://localhost:8790; bản online Cloudflare Worker `meme-lab`, mật khẩu 1 lần). Xem CLAUDE.md đầu file.
- Giant Friend (đổi tên từ FRIEND - Eldritch Apocalypse): gầm lần đầu giây 3, sau đó mỗi 5s · mỗi lần +20 dame/luồng + hồi 50 máu/luồng · gầm 1 → FORM 1, gầm 2 → FORM 2 + sóng chấn PHÁ VIỀN SÂN (như Boxing Cat ≥500)
  · lần 3 → FORM 3 (to 1.2×, nửa dưới mờ nhìn xuyên nền, KHÔNG viền màu đội) → BOM VĨ THÚ: biến hình xong mới tụ, đứng yên tụ 3s TẠI 1 CHỖ (cầu chakra đỏ + xanh xoáy vào khối tím, cầu to ×3, `FE_BALL_K`),
  thân ngả người dồn lực + giật ngược khi phóng → chạm = cutscene nổ nguyên khung (`FE_BOOM_*`, viền đen trên dưới) → kết liễu mọi địch (không hiện số) → sàn vỡ còn mảng giữa ~3/4.
- Beluga gặp Giant Friend: chỉ kêu cứu, lắc hoảng loạn, hét → zoom nhẹ + rung + ahhh · dính đòn đầu → ảnh mèo khóc `BL_CRY.webp` · bom bay ~35% thì DỪNG → zoom mặt Beluga gõ "really bro, u want me fight this" → tiếng fahhh 0.75s (ĐÃ BỎ VFX loá tím) → cutscene nổ.
- Video: `Beluga vs Giant Friend` seed 9 (PC: Desktop\Meme Battles\Lô 01-12). Ảnh duyệt: out/review/beluga-gf-v4/.
- Cách lấy lại ẢNH ANH DÁN TRONG CHAT: đọc file nhật ký phiên `~/.claude/projects/<thư mục repo>/<session>.jsonl` (ảnh ở dòng type "attachment"/"user", base64) — script mẫu D:\tools\tmp\cbl-work\forms\lay-anh.py.
- Công cụ "nhìn tiếng": vẽ phổ + đường độ to (script spec.py, đã dùng để trộn gf_charge / gf_fire / gf_boom) — nên đưa vào tools/x/ khi làm tiếp.

## ✅ (01/12 tối, Mac) ĐÃ LÀM mục 1–3 dưới
- Mục 1: form 3 → cả khung vỡ kính kiểu Sans → sân `hell` (Huyết Nguyệt) → mới tụ bom. Chi tiết: docs/notes/memes.md mục Giant Friend.
- Mục 2: `gf_owa` One-Winged Angel 11.1s (myinstants, đoạn dàn dây + hợp xướng dồn dập) phát lúc lộ sân mới.
- Mục 3: quay lại Beluga vs Giant Friend seed 9 sân xmas (Giant Friend thắng còn 289, 26.2s; vỡ kính 14.8s, nổ ~19.5s) → Mac `~/Desktop/Meme Battles/Lô 01-12/` (bản mở đầu cận). Ảnh duyệt: out/review/beluga-gf-hell/.
- Mục 4 (Blender): đã trả lời anh trong chat (01/12 tối) — chưa thử.
- Mục 6 CLAP: ĐÃ CÀI trên Mac (`~/tools/clap-venv`, công cụ `tools/x/clap-score.py`, cách dùng trong skill tim-sound bước 1b). Windows chưa cài.
- Còn mở: mục 5 VFX Sound (anh: để làm sau), 7 sim.js treo trên Windows. Repo meme-anime-lab đã clone về Mac `~/Projects/meme-anime-lab`.

## ❌ CHƯA LÀM — anh giao, Mac làm nốt
1. **FORM 3 = ĐỔI SÂN HUYẾT NGUYỆT** (anh 01/12): lúc biến form 3 → MỌI THỨ VỠ TAN giống Sans (xem cách Sans phá sân), rồi đổi sang sàn HUYẾT NGUYỆT (giống Friend Raid: đá nổi dưới trăng máu)
   nhưng MÁU ME + ĐỊA NGỤC hơn. Sân mới = 1 lớp riêng (luật SÀN LÀ 1 LỚP RIÊNG). Sau đó mới tụ bom vĩ thú.
2. **Nhạc nền "One-Winged Angel" (Final Fantasy VII)** khi vào form 3 / sàn mới — CẮT lấy đoạn CAO TRÀO đánh boss (không lấy cả bài). Khai `SND_MUSIC` + `SND_LUFS`, tắt trong `stopAllBattleMusic`.
3. Quay lại `Beluga vs Giant Friend` seed 9 (sân xmas) sau khi có 1 + 2, soát khung PNG gửi anh.
4. **Blender**: anh hỏi có thể dùng Blender làm Giant Friend sinh động hơn không → CHƯA trả lời / thử. (Blender có ở D:\tools\blender-5.2.4 trên PC; Mac xem luong-phim-blender.md.)
5. **VFX Sound** (lab — anh: "lab để lại note làm sau"): lấy tiếng nổ các cảnh CHIÊU THỨC PHÁT NỔ trong YouTube f2cHxxUVWmg ("Top 5 Anime Explosions Sound Redesign", 4 phút),
   chia nhỏ từng cú, GIỮ CẢ ĐOẠN VIDEO MINH HOẠ, đưa vào lab thành mục "VFX Sound" cạnh Kho VFX (+ R2). Đã có trên PC: video D:\meme-anime-lab-videos\vfx-sound-src\anime-explosions.mp4,
   34 cú bùng tiếng dò tự động (D:\tools\tmp\cbl-work\no.json, script do-no.py, bảng soát no-soat-1/2.jpg) — CHƯA lọc tay (0:00–0:12 mở đầu và 3:06–4:00 phần kết: bỏ).
6. Công cụ AI chấm tiếng (CLAP) để chọn / trộn tiếng tốt hơn — đề xuất, chưa cài.
7. Tool `sim.js` hay treo trên Windows (render-match --sim thì chạy tốt) — chưa tìm nguyên nhân.
