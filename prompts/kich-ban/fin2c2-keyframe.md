# Final Part 2 · Cảnh 2 — BẢNG KEYFRAME combat Chaos Chill vs Depressed
> Trạng thái (16/12 tối): **Đ1 BẢN 3 ĐÃ DỰNG** theo anh "effect căng hơn nữa, đánh đấm phải lực, cứ xài cả UNO, cắt khung ra đưa nó xử lý" + "thêm đoạn tích lực đạp đất sau biến thân, slowmo chấn vỡ đất rồi lao đi": 354 khung = 14,75s, CHỜ ANH XEM. Đ2, Đ3 chưa làm.
> Dựng: `A2D_HD=1 python tools/anime2d/canh_fin2_2a.py out/fin2_2a.mp4` (bảng cảnh `SHOTS` + `CUES` trong file là bản ĐÚNG NHẤT). Luật: `docs/notes/lam-phim.md` · nét: skill `anime-2d`.
> 19 hình GPT: `tools/anime2d/ref/fin2/k2_A1…A7` (key nhân vật) · `k2_U1…U7` (khung effect UNO, GPT VẼ LẠI thành tranh của mình) · `k2_T1…T5` (tích lực, giậm đất, slowmo). CHƯA dùng AI video, 0 credit vidIQ: chuyển động toàn bộ là code.
> Clip UNO gốc có tên tác giả cháy cứng (`unm-vo`) → chỉ dùng làm mẫu cho GPT vẽ lại, KHÔNG dán clip, không xoá tên, không commit khung gốc.
> Model: Chaos `tools/anime2d/ref/fin2/chaos_model.webp` (anh chốt 16/12) · Depressed `tools/anime2d/ref/painmeow_*.webp`.

## Cách dựng chung (đề xuất)
- **Màu rút hết theo nhịp tim** (2.3) = cửa vào đen trắng. Giữ đen trắng suốt 2.3 → 3.4; màu trở lại ở 3.5, lúc aura đen tắt.
- Effect có màu, mỗi đứa 1 màu: Chaos ĐỎ THẪM, Depressed TÍM (khiên, Shinra Tensei). Ngoài ra không màu nào khác.
- Nền: đất phẳng + trời trơn (`bg_plain` ép đen trắng), nhà chỉ là khối đen. Nổ / xuyên nhà mới thêm chi tiết.
- Trục: 2.3 Chaos TRÁI, Depressed PHẢI. 2.4 Chaos tele ra sau lưng → từ đó Chaos PHẢI, Depressed TRÁI tới hết 2.5.
- Chia 3 đoạn, duyệt xong đoạn này mới làm đoạn sau: **Đ1** = 2.3 + 2.4 (9s) · **Đ2** = 2.5 tràng 8–10 cú · **Đ3** = 2.6 + 2.7.

## Đ1 bản 3 — nhịp hiện tại (354 khung = 14,75s)
| khung | giây | cảnh | hình |
|---|---|---|---|
| 0–47 | 0,0 | mắt đờ · gục · xích siết · mắt trắng | A1, A2, `chill_wrist`, A3 |
| 48–69 | 2,0 | sét giáng · bão sét quanh Chill bị xích | U1 |
| 70–111 | 2,9 | xích đứt · Chaos đứng dậy trong cột aura · mặt mực, mắt rực | A4, U2 |
| 112–129 | 4,7 | TÍCH LỰC: vạch lực hút vào người, đất rạn | `chaos_model` |
| 130–152 | 5,4 | GIẬM ĐẤT · nhìn từ trên, vết nứt chạy ra 4 mép | T2, T1 |
| 153–190 | 6,4 | SLOWMO: đá lơ lửng trước trăng, 5 khung cuối giật nhanh lại | T5, T3 + 4 lớp đá |
| 191–198 | 8,0 | PHÓNG ĐI, đất sau lưng nổ | T4 |
| 199–242 | 8,3 | mắt Depressed · vút · chỗ đứng trống · hiện sau lưng · kéo tay · khiên | A5, A6 |
| 243–275 | 10,1 | CHẠM bóng 2 tông · sóng xung kích · vỡ khiên · trúng mặt | A7, U3, U4 |
| 276–323 | 11,5 | văng · xuyên nhà · đâm vách đá | U5, U6 |
| 324–353 | 13,5 | nổ ở chân trời, Chaos đứng trước · giữ dáng | U7, A7 |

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
