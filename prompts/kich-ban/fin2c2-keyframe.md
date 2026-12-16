# Final Part 2 · Cảnh 2 — BẢNG KEYFRAME combat Chaos Chill vs Depressed
> Trạng thái (16/12): anh bảo "triển tiếp đi" → **Đ1 ĐÃ DỰNG**: `tools/anime2d/canh_fin2_2a.py` (9,0s, 0 credit vidIQ), CHỜ ANH XEM. Đ2, Đ3 chưa làm. Luật: `docs/notes/lam-phim.md` mục 0 · nét: skill `anime-2d`.
> 7 key đã vẽ: `tools/anime2d/ref/fin2/k2_A1 … k2_A7.webp`. Xuất: `A2D_HD=1 python tools/anime2d/canh_fin2_2a.py out/fin2_2a.mp4`.
> ⚠️ KHÔNG dùng clip `unm-set`, `unm-vo` trong Đ1: `unm-vo` có tên tác giả ("Written / Directed / Edited by Legendary Jay") chạy suốt, xoá tên rồi đăng là rủi ro bản quyền nặng nhất → sét, nổ đỏ, mảnh khiên vẽ bằng CODE (`jag_bolt`, `red_burst`, `shards`, `shield`, `aura_column`).
> Model: Chaos `tools/anime2d/ref/fin2/chaos_model.webp` (anh chốt 16/12) · Depressed `tools/anime2d/ref/painmeow_*.webp`.

## Cách dựng chung (đề xuất)
- **Màu rút hết theo nhịp tim** (2.3) = cửa vào đen trắng. Giữ đen trắng suốt 2.3 → 3.4; màu trở lại ở 3.5, lúc aura đen tắt.
- Effect có màu, mỗi đứa 1 màu: Chaos ĐỎ THẪM, Depressed TÍM (khiên, Shinra Tensei). Ngoài ra không màu nào khác.
- Nền: đất phẳng + trời trơn (`bg_plain` ép đen trắng), nhà chỉ là khối đen. Nổ / xuyên nhà mới thêm chi tiết.
- Trục: 2.3 Chaos TRÁI, Depressed PHẢI. 2.4 Chaos tele ra sau lưng → từ đó Chaos PHẢI, Depressed TRÁI tới hết 2.5.
- Chia 3 đoạn, duyệt xong đoạn này mới làm đoạn sau: **Đ1** = 2.3 + 2.4 (9s) · **Đ2** = 2.5 tràng 8–10 cú · **Đ3** = 2.6 + 2.7.

## Đ1 — Hoá Chaos → đấm vỡ khiên (216 khung, 24 hình/s = 9,0s)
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
