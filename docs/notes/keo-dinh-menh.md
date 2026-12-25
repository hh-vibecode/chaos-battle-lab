# ⚔️ KÈO ĐỊNH MỆNH (anh 10/12)

**Thuật ngữ:** "kèo định mệnh" = cảnh đối đầu RIÊNG chỉ xảy ra khi 2 meme cụ thể gặp nhau
(vd Depressed Cat × Giant Friend). Anh nói "thêm kèo định mệnh A × B" là hiểu ngay việc này.

## Luật chung
- Chỉ bật khi ĐÚNG cặp đó gặp nhau (1vs1). Gặp meme khác thì skill / kết liễu chạy như thường.
- Thường thay cái KẾT bình thường bằng 1 đoạn riêng: đối thủ phản kháng, có tương tác đặc biệt, rồi mới hết trận.
- Bám luật chung của game: cutscene phủ kín màn không có gì của trận; cảnh trên sân giữ thanh máu; hard CC đứng hình;
  VFX gọn, hiệu ứng lớn làm bằng công cụ (Blender) chứ không vẽ code; không tràn màn.
- Kịch bản `--inject` của máy quay KHÔNG cần ép: cặp đó gặp nhau là tự chạy (chỉ lọc seed như thường).
- Làm xong: thêm 1 dòng vào bảng dưới + chụp khung soát (`tools/x/match-shot.js`).

## Danh sách
| Cặp | Ai thắng | Diễn biến | Code |
|---|---|---|---|
| Depressed Cat × Giant Friend | Depressed | Đủ 5 stack thì LUÔN dùng Chibaku Tensei (không bốc 50/50 với Shinra). Phong ấn to hơn thường (~75% bề ngang màn). Nhốt xong KHÔNG kết trận: Giant Friend gầm trong phong ấn (sóng đỏ gợn nước) → phong ấn nứt rực đỏ → đuôi xúc tu đâm xuyên vươn ra → mảng trước vỡ lộ nửa mặt (mắt vàng + răng) → Kamui hút cả Depressed lẫn phong ấn đi → hết trận. | `js/chibaku.js`: `_dpPickFin(f)`, `CB_GFT`, `_cbGfTick`; khung Blender `tools/blender/cb_sphere.py --mode gf --face <đầu FE_FORM_3 cắt 85,0,355,215>` → `assets/img/depressedcat/CB_GF.webp`. (anh 11/12) ruột phong ấn = ĐÁ tối (bỏ lõi đỏ), mặt dán trên chỏm cầu NẰM TRONG vỏ, lỗ vỡ = đúng các mảng phủ nửa mặt (`HX/HY/HRX/HRY`); tay góc sân của GF bị xoá khi Chibaku bắt đầu |
| ⛔ TẮT (anh 20/12 tối: "thôi làm trận bình thường" — `CGD.ON=false`, code còn đó) Chill Guy × Depressed Cat (anh 20/12) | Hoà, bỏ ngỏ | Đủ 5 nấc thì LUÔN dùng Shinra Tensei. Lúc hô chiêu Chill Guy lướt ra đứng chắn (27% cạnh ngắn sân tính từ tâm). Sóng sắp chạm → KHUNG NỘ ĐEN kiểu Gon (y Final 1 c6) phủ kín màn 1.2s, cả trận + sóng đứng yên (aura = lửa trắng TOẢ RA khỏi viền thân, dài dần tới cuối khung — anh 20/12 tối: aura CHỈ trong cutscene, bỏ tường aura trên sân) → về sân: Chill BẬT 1 MẢNG SÀN nghiêng lên trước mặt (cắt đúng hoạ tiết sân, chỗ cũ lộ hố) để đỡ, không cần thấy rõ cú đỡ; mảng sân sau lưng (bóng đổ của tảng sàn) KHÔNG tan, Chill còn 1 MÁU → hết Shinra: 2 con lấy đà, lao vào nhau → chạm: trắng xoá rồi tối dần, cả 2 biến mất = hoà (anh tự cắt ở cú chạm). Trận ~27.6s. | `js/chilldp.js` (`CGD`, `_cgdMark/_cgdPsTick/_cgdTick`, khung nộ `_cgdRage` = bản chép `gonRage` js/film-fin1c6.js đổi sang màn dọc), móc vào `_psStart/_psTick/_psDrawUnder/_psDraw` (game.js) + `_dpPickFin` (chibaku.js). Tiếng: `l2p_riser` (khung nộ) · `chillguy_uppercut` + `kn_boom_low` (aura bùng) · `kn_boom_low` + `se_impact_stop` (va chạm). |
| **Boxing Cat × Jotaro Cat — ĐỌ TAY** (anh 25/12) | HOÀ, cả hai cùng tan | Điều kiện: Boxing tích đủ dame hạ Jotaro (`dmg ≥ máu Jotaro`) VÀ Boxing còn ≤200 máu (một cú The World 200 dame là chết); ai ra tay trước cũng thành đọ tay; tới lượt Jotaro thì nó HÔ "Star Platinum: The World!" xong mới vào (anh 25/12 "kích hoạt sau khi jotaro cast the world mới phù hợp", cờ `jtStop.bj`). Hoặc: The World thường vừa đấm Boxing xuống ≤200 máu → Boxing vừa tích đủ là vào ngay, khỏi đợi lượt The World kế (`bjCho` / `_bjHen`). 🎵 Nhạc cảnh = GOLDEN WIND (`bj_goldenwind`, 134.8 nhịp / phút, nhạc bung đúng lúc ORA ORA, `BJ` xếp theo phách), nhạc Boxing TẮT HẲN lúc vào cảnh (anh 25/12). ① khung truyện ドドドド (Boxing nhìn từ sau lưng, lửa xanh) → ② 2 cặp mắt → ③ ORA ORA như gif anh gửi (tường nắm đấm, vòng gai, đĩa kính) → ④ thu tay → ⑤ 2 nắm đấm cuối, không gian nứt như kính → ⑥ chấn động quét hết map, sàn + rào nát → ⑦ 2 thân nứt toác rồi tan → ⑧ chữ WORTHY OPPONENT / DOUBLE K.O. kiểu game đối kháng. Cảnh dài ~5.9s + chữ. 40 seed sân noel / space: 18 trận ra đọ tay, sớm nhất giây 23.9 (seed 40, 7, 29), không sớm hơn được vì Boxing phải dồn đủ 1000 dame; đo thử Boxing tích nhanh hơn 1.6 lần thì đọ tay từ giây 18.8 (chưa áp, chờ anh chọn). Chỉ 1vs1 | `js/boxing-jotaro.js` (mốc giờ `BJ`), ảnh `assets/img/kdinh/`; sim tắt vẽ thì tự bỏ phần dựng hình (`_bjTat`) |

## Cách thêm 1 kèo mới
1. Chỗ meme chọn chiêu / kết liễu: kiểm tra đối thủ (`fighters.some(o => o.type === '<key>' && o.team !== f.team && !o.dead)`) để ép đúng chiêu.
2. Đánh dấu cảnh (`q.gf`-kiểu cờ riêng) và tách 1 hàm tick riêng (mẫu `_cbGfTick`) với bảng nhịp ms (mẫu `CB_GFT`).
3. Hiệu ứng lớn: dựng chuỗi khung bằng Blender (mẫu thêm `--mode` vào script sẵn có), đo vùng phủ để không tràn màn dọc 9:16.
4. Soát: chụp dày cả cảnh, nhìn kỹ khung lúc rung mạnh (chớp trắng theo khung sân đã chặn khi sân Chibaku vỡ).
