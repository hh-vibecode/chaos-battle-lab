# Việc dở 30/12 — Sung Jin-Chad: cú BÙNG NỔ lúc đủ 1000 aura (trùng DROP)

Anh (30/12 trưa): "xử lý cho t phần 1000 aura vs domain cần có cái gì đó effect bùng nổ cùng vs pha drop thay vì nhạt nhoà như hiện tại, nó cứ bụi đều đều. Note lại nhé, h t về chiều làm sau."

## Đã chốt
- 🎵 NHẠC CHÍNH = **NO ERA AMOR (Super Slowed) – DJ Asul, bản bỏ lời** (Ver 1179, anh "chốt bài này làm nhạc chính"). Không đổi bài nữa trừ khi anh bảo. Cách ghép: `tools/x/nhac-sungjinchad.py`, chi tiết: `docs/notes/memes.md`.
- CHƯA quay lại trận nào. 2 file 3K trong `Lô 30-12` (Doge, Gigacat) còn nhạc PASSO cũ; làm xong hiệu ứng, anh duyệt rồi mới hỏi quay lại.
- Con thứ 3 (phải đánh cả bóng Doge + Gigacat): anh CHƯA chọn. Claude đề cử Clapping Cat; dò lại seed vì nhạc + nhịp giật đã đổi.

## Hiện tại đang ra sao (vì sao nhạt)
Giây 16.3, cú giật thứ 15 = 1000 aura = DROP. Lúc đó code chỉ có (js/sungjinchad.js):
- `_sjAura`: chữ "AURA DOMAIN" + tiếng `sj_mog` + `addShake(7, 4)` → y như lên hạng A, chỉ to hơn chút.
- Lãnh địa loang TỪ TỪ 0.9s (`_sjLdAnh`, `B.ldO`), không có điểm nổ.
- Lửa aura (`_sjLua`) + sàn méo (`_sjSan`) nhấp nháy theo phách một cỡ như nhau từ trước tới sau drop → "bụi đều đều".

## Hướng làm (Claude đề xuất, anh CHƯA duyệt)
Làm tương phản: HÚT VÀO → KHỰNG → NỔ → sau đó đập theo beat.
1. **Lấy đà, 2 phách trước drop (~1.2s):** lửa aura + bóng dưới sàn bị hút ngược về chân hắn, sân tối dần.
2. **Đúng phách drop:** khựng 3–4 khung (hắn đứng yên một dáng), bóng đen NỔ từ chân hắn, phủ kín sân trong ~0.2s thay vì 0.9s; mép sóng bẻ méo sàn + viền + địch (shader kiểu `UQ_FS` của Unchill Guy, viết RIÊNG cho con này), rung mạnh 1 cú, cột aura tím phụt cao rồi hạ xuống.
3. **Sau drop:** cú giật nào (2 cú / 4 phách) lửa + sàn cũng đập mạnh đúng cú bass, 2 phách đi thì lặng hẳn → hết đều đều.
4. Lần 2 trở đi (mất aura rồi đủ lại 1000): bản nổ NHỎ hơn, để cú đầu trùng drop vẫn là điểm nhấn.

## Luật phải giữ khi làm
- Khớp drop: phách 28 (`SJ_DROP`), giây 16.3. Khựng khung thì nhạc vẫn chạy → kiểm lại nhịp giật sau đó không trễ (`B.bu` đã cộng bù).
- VFX thật bằng shader, gọn: MỘT cú nổ rõ, không chồng sét + vòng + hạt; không vẽ kiểu anime; không vòng tròn toả đơn thuần. Không dùng lại hiệu ứng của meme khác.
- Meme giữ nguyên ảnh gốc, không phình / nhảy. Thanh máu không biến mất. Hiệu ứng mặt sàn nằm trên lớp sàn. Không dùng `Math.random`. Không thêm dame.
- Tiếng nổ nếu có: 1 cú ngắn đúng phách, không che bass của bài.

## Thử nhanh
Trận Doge seed 1 (75 máu lật kèo, hạ 24.72s): `node tools/x/sim.js sungjinchad --vs doge --seed 1 --n 1 --arena space --inject tools/x/lab/steer-jc-mo-dau.js`; quay thử `render-match … --w 720 --seed 1` cùng `--inject` đó, soát kỹ khung giây 15–18. ⚠️ Sửa hiệu ứng mà đổi nhịp (khựng) thì kết quả seed có thể đổi → sim lại.

Xong + anh duyệt thì xoá dòng nhắc trong CLAUDE.md.
