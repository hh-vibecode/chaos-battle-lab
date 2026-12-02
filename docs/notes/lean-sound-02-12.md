# 🎯 LEAN + SOUND ĐÃ (anh 02/12) — mục tiêu chung cho MỌI trận

Anh: "t muốn mọi thứ LEAN hơn và SOUND nó ĐÃ hơn" · "sound phải satisfy thì xem nó mới đã được, KHÔNG CHỈ phần nhìn" ·
"sàn đấu và meme nổi bật hơn, không bị quá chìm vào ngoại cảnh".

Mẫu anh gửi: Short `giga cat vs samurai cheems` (kênh @CatMemeArena — kênh CHÉP meme Gigacat của mình), link
https://www.youtube.com/shorts/m4W190_ZxmI · bản tải: `tools/x/_ref/m4W190/ref.mp4` (gitignore).

## So sánh (02/12, đo bằng phổ tiếng + từng khung)
- Chất lượng video KHÔNG phải lý do: mình 1620×2880 ~30 Mbps, họ 1080×1920 ~1.7 Mbps.
- TIẾNG họ: KHÔNG nhạc nền; mỗi đòn 1 cụm tiếng ~0.5s, sắc, cắt gọn, giữa các đòn IM HẲN; tiếng sáng, ít trầm → đòn nào ra đòn đó.
  TIẾNG mình: kín liên tục, không khoảng lặng (nhạc meme lặp + nhạc biến hình + nổ + đập chồng nhau), dải trầm <300 Hz đặc suốt → ĐỤC, đòn lẫn nhau.
- TRÚNG ĐÒN họ (0.3–0.5s): vòng trắng mảnh loé ra ở chỗ va chạm · con bị trúng văng lùi + vệt mờ · bụi vụn nhỏ · số dame đỏ to viền tối BẬT lên rồi trôi · máy nhích lại gần + rung nhẹ theo cú.
  Mình (Ver 829): chỉ chớp đỏ + nhún jelly (anh 01/12 chê rung / xoay / dịch "lố" → GIỮ không xoay / dịch thân meme).
- SÂN họ: 1 màu xanh trơn + viền trắng mảnh, nền ngoài tối trơn, ít chữ → meme nổi. Mình: sàn tối gần màu meme + ngoại cảnh nhiều chi tiết (cực quang, pha lê, cây, đèn, chữ to) → meme chìm.

## Việc làm (thứ tự)
1. TIẾNG (bộ trộn video `tools/mix-plan.py` — áp cho mọi lần quay / redub, không đổi seed):
   cắt trầm tiếng hiệu ứng + tăng độ sáng · nhạc meme nhường (duck) dưới mọi cú đánh · ép đuôi tiếng nhỏ để có khoảng lặng giữa các đòn.
2. SÂN NỔI: làm tối + dịu ngoại cảnh (chỉ lớp trời / cảnh ngoài sân), viền sân sáng mảnh. Không đổi luật màu sân.
3. TRÚNG ĐÒN: ⛔ anh gạt vòng trắng + tia + máy nhích ("m thêm hit effect vào làm gì, t cần lóe sáng nhẹ thôi + jelly nhẹ ~5%").
   ĐÃ LÀM: chỉ 1 chớp sáng mềm ~0.12s ở chỗ va chạm (thay ảnh Retro Impact cũ) + jelly 5% + nhấp nháy đỏ cũ (Ver 829) · số dame to hơn, viền tối dày, bật nhẹ.
   ⚠️ SEED: `spawnHitImpact` cũ rút 2 số ngẫu nhiên + `playVFX` gọi `spawnParticles` (rút thêm) — bản mới giữ y các lần rút đó. Đã kiểm 4 trận Lô 01-12 bằng render-match --sim: ra y hệt.
4. (anh 02/12) BỎ phần ĐÁ DƯỚI SÂN (khối đá lơ lửng dưới mặt sàn) — "không cần đâu". Sân chỉ còn mặt sàn phẳng + viền.
5. (anh 02/12) Làm xong → QUAY LẠI 4 trận Lô 01-12 (hình + tiếng mới, cùng seed, sân xmas): Beluga vs Giant Friend (seed 9) · Bruce Lee Cat vs Electric Guitar Cat (seed 12, `--song electricguitarcat=guitar_yousayrun`) · Drooling Cats vs Cat.exe (seed 5) · Gigacat vs Ricardo Milos (seed 4).

## ĐÃ LÀM (02/12, Mac)
- ⛔ anh 02/12: "không cần thay giống tiếng đòn Short kia, làm LEAN sound CỦA MÌNH — tất cả sound hit luôn" → BỎ bộ hit2_* (đã xoá). Giữ tiếng của mình, chỉ làm gọn:
  · 3 file `hit_light / hit_mid / hit_heavy` cắt lặng đầu + đuôi còn 0.3 / 0.4 / 0.5s (hit_heavy cũ kéo 1.5s đều) + bỏ rền trầm (bản gốc trong git trước Ver 834).
  · MỌI tiếng hiệu ứng ≤2.5s trong video: bộ trộn cắt đuôi nhỏ dần (dưới đỉnh 24 dB) · tiếng va chạm (tên có hit/punch/impact/smash/slap/bonk/clang/kick/bite/slash/crash) giữ tối đa 0.6s.
- `tools/mix-plan.py` (bộ trộn video): tiếng hiệu ứng lọc <90 Hz, −4 dB @200 Hz, +2.5 dB @4 kHz · nhạc lọc <50 Hz, −6 dB @220 Hz · nhạc meme nhường (tối đa −7 dB) dưới cú đánh. `--old` = trộn kiểu cũ.
- Ngoại cảnh tối đi (`_skyLeanDim`, phủ 0.45 + tối dần ra mép) · bỏ đảo đá / pha lê / sỏi dưới sân (`FLOOR_LEAN`).
- (anh 02/12) BỎ sân Grass + Volcano → còn 3 sân · mặt sân 1 màu pastel phẳng sáng hơn tí (`flat`: Space #4a4682 · Beach #968c7b · Christmas #454e5e), bỏ ô đá + dải sáng mép.
