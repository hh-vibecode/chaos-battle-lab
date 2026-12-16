# Final Part 2 · Cảnh 2 — BẢNG KEYFRAME combat Chaos Chill vs Depressed
> Trạng thái (16/12 tối): **Đ1 BẢN 5 = GPT key + 4 CLIP SEEDANCE 2 + 2 CLIP KLING (biến thân) + code**. Bản 5 thay màn biến thân code bằng animation thật, 506 khung = 21,1s — ✅ ANH DUYỆT 16/12 ("phim auke r, combat cũng được 70% mong muốn"). ⚠️ Đ2/Đ3: Pain Cat hay bị vẽ còn 1 TAY lúc đỡ / tấn công → đếm tay mọi key (skill anime-2d mục 5). Đ2, Đ3 chưa làm.
> Dựng: `A2D_HD=1 python tools/anime2d/canh_fin2_2a.py out/fin2_2a.mp4` (bảng cảnh `SH` + `CUES` trong file là bản ĐÚNG NHẤT). Luật: `docs/notes/lam-phim.md` · nét: skill `anime-2d`.
> Hình GPT: `tools/anime2d/ref/fin2/k2_A* · k2_U* (khung effect UNO, GPT VẼ LẠI) · k2_T*`. Không dán clip UNO gốc, không xoá tên tác giả, không commit khung gốc.
> Clip AI (ngoài repo): `D:\meme-anime-lab-videos\fin2-ai\c2d1_clip1…4.mp4` + khung đầu / cuối `.png` + `f1…f4/` · biến thân: `bien-than\clipA_kling.mp4, clipB_kling.mp4` + `r_a/r_b/r_c.png` + lệnh `lenh.md` → khung `f5/ f6/` (1080p, không cần phóng nét) (khung đã phóng nét, làm lại bằng `tools/anime2d/phong_net_ai.py`).
> Model: Chaos `tools/anime2d/ref/fin2/chaos_model.webp` (anh chốt 16/12) · Depressed `tools/anime2d/ref/painmeow_*.webp`.

## Cách dựng chung (đề xuất)
- **Màu rút hết theo nhịp tim** (2.3) = cửa vào đen trắng. Giữ đen trắng suốt 2.3 → 3.4; màu trở lại ở 3.5, lúc aura đen tắt.
- Effect có màu, mỗi đứa 1 màu: Chaos ĐỎ THẪM, Depressed TÍM (khiên, Shinra Tensei). Ngoài ra không màu nào khác.
- Nền: đất phẳng + trời trơn (`bg_plain` ép đen trắng), nhà chỉ là khối đen. Nổ / xuyên nhà mới thêm chi tiết.
- Trục: 2.3 Chaos TRÁI, Depressed PHẢI. 2.4 Chaos tele ra sau lưng → từ đó Chaos PHẢI, Depressed TRÁI tới hết 2.5.
- Chia 3 đoạn, duyệt xong đoạn này mới làm đoạn sau: **Đ1** = 2.3 + 2.4 (9s) · **Đ2** = 2.5 tràng 8–10 cú · **Đ3** = 2.6 + 2.7.

## Đ1 bản 5 — nhịp hiện tại (506 khung = 21,1s) · 4 clip Seedance 2 720p 4s = 480 credit + 2 clip Kling 4.5 1080p 5s = 400 credit, đạt cả 6 ngay lần đầu
| cảnh (tên trong `SH`) | nguồn |
|---|---|
| mat · tay · muc | tranh GPT + code |
| **quy** (quỳ, xích, mặt chìm bóng) → tay → **gam** (đứng dậy, NGỬA MẶT GẦM, sóng xung kích, sét, xích đứt) | **KLING A** (r_a → r_b) + âm bản trắng / đỏ lúc bùng, vòng sóng, rung · tiếng gầm `demon_roar2` |
| **bien** (mực đen lan, phình cơ, lông hoá đen → BỜM BÙNG + cột hào quang đen viền đỏ) | **KLING B** (r_b → r_c) + âm bản lúc bờm bùng, vòng sóng |
| **tich** (gồng, co gối) → dap (giày nện) → nut (nứt nhìn từ trên) → **lun** (sụp hố) | **CLIP 2** + tranh |
| **cham3** (slowmo trước trăng) → **bat** (bật khỏi đất) → phong | **CLIP 1** + tranh |
| matdp · vut · trong · sau | tranh + code |
| **lay** (vặn người, khiên bật) → cham · do (impact) → **giang** (nghiến khiên) | **CLIP 3** + code |
| vo → **xuyen** (khiên vỡ, đấm trúng ngực) → vong → **bay** (thổi bay) | **CLIP 4** + tranh |
| quang · van · vach · noxa → **het** (bờm hạ) | tranh + code · **CLIP 4** đoạn cuối, cắt cận |

Khung đầu → khung cuối: 1 Chaos thấp người trước trăng → hố trống + bụi · 2 đứng → chồm trong hố · 3 tay vươn, mèo giơ chân → đấm chạm khiên · 4 (= khung cuối clip 3) → mèo văng xa.
Công thức lệnh: mẫu 5 khối ở `lam-phim.md`, chia hành động theo giây. Lỗi AI tự thêm: má mèo hồng, mắt hồng → lọc màu `ai(pink=True)`; thân mèo không gập quanh nắm đấm (cắt còn 10 khung, chèn impact).

## Đ1 bản 1 — bảng anh duyệt đầu tiên (216 khung = 9,0s, giữ để đối chiếu)
| # | khung | giây | giữ | hình | cỡ + góc | lấp | VFX | tiếng |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0.00 | 12 | **[mới A1]** mắt Chill lim dim, đờ ra | cực cận | giữ | nhịp tim 1: màu rút một nửa | tim |
| 2 | 12 | 0.50 | 12 | **[mới A2]** Chill bị xích, đầu gục | trung, ngang | giữ | nhịp tim 2: mất hẳn màu | tim |
| 3 | 24 | 1.00 | 10 | cổ tay quấn xích siết lại (`chill_wrist`) | cận | code rung | xích run | xích |
| 4 | 34 | 1.42 | 14 | **[mới A3]** mắt mở trừng, con ngươi tan thành trắng | cực cận | code mở mí | loé trắng ở mắt | tắt hết tiếng |
| 5 | 48 | 2.00 | 18 | bóng Chill co người, sét giáng | toàn | `unm-set` | sét trắng + đỏ, khói | sét |
| 6 | 66 | 2.75 | 4 | khung 2 tông, xích nổ tung | impact | giữ | mảnh xích đen | đứt xích |
| 7 | 70 | 2.92 | 26 | **[mới A4]** Chaos đứng dậy trong khói, bờm bốc ngược | toàn, rất thấp | code đẩy máy | cột aura đen phụt lên trời, viền đỏ | gầm aura |
| 8 | 96 | 4.00 | 16 | Chaos chồm lấy đà, nhếch mép (`chaos_model`) | trung, thấp | code trôi nhẹ | đất nứt dưới tay | đất rạn |
| 9 | 112 | 4.67 | 10 | mắt Depressed (`painmeow_eyes`) | cực cận | giữ | tím trong mắt | — |
| 10 | 122 | 5.08 | 2 | Chaos thành vệt đen | toàn | smear | vệt ngang | vút |
| 11 | 124 | 5.17 | 12 | chỗ Chaos đứng TRỐNG, Depressed ngơ (quay trái) | toàn | giữ | bụi còn bay | lặng |
| 12 | 136 | 5.67 | 8 | **[mới A5]** 2 mắt trắng + mõm Chill hiện sau lưng Depressed | cận, qua vai | giữ | bóng đen phủ dần | — |
| 13 | 144 | 6.00 | 6 | **[mới A6]** Chaos kéo nắm đấm ra sau | trung, thấp | code | bờm giật ngược | hít |
| 14 | 150 | 6.25 | 6 | Depressed xoay lại, dựng khiên (`painmeow_block`) | trung | code xoay | khiên TÍM | khiên |
| 15 | 156 | 6.50 | 2 | tay thành vệt | trung | smear | vệt đỏ | vút |
| 16 | 158 | 6.58 | 4 | **[mới A7]** CHẠM: nắm đấm vào khiên, cả 2 đứng hình | trung 2 đứa | giữ | máy rung | nổ trầm |
| 17 | 162 | 6.75 | 2 | khung 2 tông đỏ – đen | impact | giữ | vạch tụ điểm | — |
| 18 | 164 | 6.83 | 10 | khiên nứt rồi vỡ, nắm đấm xuyên qua | cận | `unm-vo` + code | mảnh tím, nổ đỏ | kính vỡ |
| 19 | 174 | 7.25 | 6 | Depressed ăn đòn, mặt méo (`painmeow_hit`) | cận | code | tia va chạm | đấm |
| 20 | 180 | 7.50 | 22 | Depressed văng xuyên 2 toà nhà | toàn, máy chạy theo | code + `unm-vo` | 2 nhịp nổ bụi, khối đen | 2 tiếng sập |
| 21 | 202 | 8.42 | 14 | Chaos còn vươn nắm đấm, bờm hạ xuống (A7) | toàn, ngang | code | bụi trôi, vệt đỏ rơi | gió |

**Hình phải vẽ mới: 7** (A1–A7, GPT, không tốn credit vidIQ). **Có sẵn: 5** (`chill_wrist`, `chaos_model`, `painmeow_eyes`, `painmeow_block`, `painmeow_hit`).
**AI video:** dựng bản đầu bằng key + code (0 credit). Nếu đoạn #13 → #16 (xoay người – dựng khiên – đấm) còn cứng thì HỎI anh rồi mới tạo 1 clip Seedance 2 4s (120 credit).

## Đ2, Đ3 — hướng (lên bảng chi tiết sau khi anh duyệt Đ1)
- **Đ2 (2.5, ~6s):** Depressed vừa giơ tay gọi Shinra Tensei là bị đấm gãy. 8–10 cú, mỗi cú chỉ giữ K2 → K4 (4–6 khung), mỗi cú 1 góc, cứ 3 cú chèn 1 khung 2 tông. Kết bằng `unm-khoi` (nhảy dưới trăng đấm xuống).
- **Đ3 (2.6 + 2.7, ~7s):** Chud quăng xích, Chaos bắt lấy mà không nhìn, quật bay. Rồi nện Depressed lún dần, máy nhìn thẳng từ trên. Kết bằng `unm-trang` (2 bóng đen, nổ trắng, hố).
