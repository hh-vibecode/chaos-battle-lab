# Tối ưu CUỐI video trận (anh 02/12/2026, từ phân tích 5 video gần nhất)

> Số liệu giữ chân chi tiết là RIÊNG TƯ (`out/bao-cao-kenh/`, không commit). Ở đây chỉ ghi kết luận + việc cần làm.

## Kết luận
1. **Đoạn "người thắng đứng im" 1,5–2s cuối làm tụt giữ chân mạnh.** Đòn kết liễu nổ xong → máy zoom mặt con thắng đứng yên chờ hết nhạc
   → người xem lướt đi. Gặp ở: Scream Cat vs Boxing Cat (kết liễu 00:16, đứng im ~2s cuối), Azel vs Battle Cat (zoom Battle Cat kêu "meo" 00:18),
   LeSunshine vs Smart Guy (mặt trời đứng yên 00:23).
2. **Trận có cốt truyện (Lore): khoảng lặng cuối quá dài.** Adolf Catler vs Evil Larry: lật kèo 1 HP ở 00:21 rất hay, nhưng 00:25 → hết là ~4s trống
   chỉ để chờ con mắt Larry mở. Battle Cat vs FRIEND: hiệu ứng cổng không gian từ 00:23 kéo dài.
3. **Chữ CTA "Like and Subscribe" lúc hết trận = báo người xem "hết rồi, lướt thôi".** Azel vs Battle Cat (00:18), LeSunshine vs Smart Guy (00:22).
   Người xem Shorts bấm đăng ký bằng nút ở góc khi thấy trận cuốn, không đợi đọc chữ cuối video.

## ĐÃ LÀM (Ver 836, 02/12)
- **Tắt MỌI CTA trong trận**: `CTA_OFF=true` trong js/game.js (cạnh `_ctaWhich`). 1vs1: dòng info 2 meme ở lại tới HẾT video
  (người xem lướt lại vòng đầu để đọc nốt). 2vs2 / Last One Standing / Fan Battle / Friend Raid: không còn chữ like-comment-share / Like and Subscribe.
  Bật lại = đổi `CTA_OFF` thành `false`.
- **Ver 837 (anh 02/12: "bỏ cả info đi, giờ dưới không có gì hết")**: tắt luôn dòng info 2 meme dưới sàn (`INFO_OFF=true`) → dưới sàn trống hẳn.

## LUẬT CẮT CUỐI cho mọi video trận từ nay
- **Cắt NGAY tại khoảnh khắc đòn quyết định vừa nổ / thanh máu vừa về 0** (cho thêm tối đa ~0,3–0,5s để thấy cú nổ chạm đỉnh). KHÔNG giữ cảnh zoom
  mặt con thắng, không chờ hết nhạc, không chờ câu "meo" / tiếng thắng. Kết đột ngột ngay cao trào.
- Khi báo bảng seed / quay xong: ghi rõ **giây hạ gục** và **giây cắt cuối** (2 số lẻ) cho từng trận.
- **Trận Lore / có chi tiết hé lộ cuối** (con mắt mở, cổng không gian, bóng đen…): chi tiết đó phải xuất hiện **sát cú quyết định** (đẩy sớm ~1,5s nếu đang
  trễ), rồi **cắt hết video ngay lúc nó vừa chớp lên** (cliffhanger). Không để quá ~1s trống trước khi hé lộ.
- Không chèn chữ CTA / màn "subscribe" nào ở cuối.

## VIỆC CẦN XỬ LÝ LẠI (chưa làm — chờ anh bảo)
- [ ] Các video đã quay mà chưa đăng: cắt lại đuôi theo luật trên.
- [ ] Adolf Catler vs Evil Larry (Lore): đẩy con mắt Larry mở sớm ~1,5s, cắt hết ngay lúc mắt vừa chớp sáng.
- [ ] Battle Cat vs FRIEND: rút ngắn đoạn hiệu ứng cổng không gian từ 00:23, cắt ngay khi cổng vừa mở.
- [ ] Soát code các màn KẾT của từng meme (zoom con thắng, câu thắng, tiếng thắng — vd Gigacat meow sau chuông, Battle Cat "meo") — nếu video
  luôn bị cắt ngay lúc hạ gục thì các màn này không cần dài; hỏi anh có muốn rút / bỏ trong game không (đừng tự bỏ).
- [ ] Công cụ: thêm tuỳ chọn cắt đuôi tự động theo giây hạ gục cho render-match / short-open.py (vd `--tail 0.4` tính từ lúc `koWinner` có giá trị) — đề xuất, chưa làm.
