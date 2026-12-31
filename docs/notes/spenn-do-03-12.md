# Đo kênh Spenn (@Spenntf2) — 8 Short, 60 khung/giây, 03/12/2026

Đơn vị: sân = bề ngang mặt sân của họ (704px trong khung 720px).

| | Spenn | Mình trước | Mình giờ |
|---|---|---|---|
| Tốc chạy thường | 0.42 sân/s | 0.425 | 0.425 (giữ; hệ số riêng từng meme giữ nguyên) |
| Thời gian đứng im | 3% | 2–40% tuỳ meme (tung chiêu) | giữ, là bản sắc chiêu |
| Nhân vật cao (khung 720×1280) | 165px | 146px | ~163px (`SHORTS_SIZE_K` 0.79 × `SHORTS_VIS_K` 1.045, phần sau chỉ phóng hình) |
| Zoom | không zoom | 0.98–1.06 | 1vs1 cỡ thường không zoom; từ 31/12 lùi ra khi có meme sắp lọt khung (tới 0.72) |
| Cam trượt (trung vị) | 0.23 sân/s | ~0.18 | ~0.21 (`CAM_PAN_K` 0.08) |
| Sân trong khung | 97.8% bề ngang | 94% | 97.5% (`SOLO_CAM_Z` 1.039; anh: "cho bằng nó hết") |

## Trúng đòn
- Đòn gần: đúng khung trúng, tốc nhảy vọt theo dame (50 → ~×1.9, 100 → ~×2.7, 125 → ~×3.1), hướng ra xa, rồi về tốc thường 5% mỗi khung. Thân nháy trắng 10 khung.
- Đạn nhỏ từ xa (~60 dame): chỉ nháy trắng, KHÔNG chậm lại. Điện / bị choáng: khựng về 0 rồi lấy lại đà 5% mỗi khung.
- Con ra đòn gần: tự khựng lại lúc vung tay (mình chưa làm).
- Mình làm ở `_hitReact` / `_hitMul` (js/game.js). Khác Spenn: đòn xa của mình CÓ khựng nhẹ (còn 35% tốc, cách nhau ≥0.7s) theo ý anh.
- Chỉ nhân vào bước chạy thường cuối `moveLogic` → chiêu lướt / bay / bám tường riêng không bị ảnh hưởng.
