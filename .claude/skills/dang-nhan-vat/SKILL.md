---
name: dang-nhan-vat
description: FORM TƯ THẾ nhân vật (anh chốt 23/12/2026 "tay chân khòe v m, logic tư thế m cũng nên học và lưu lại để thành form") — luật cơ thể học + bảng dáng chuẩn RG_FORM (hú, gầm, lấy đà, theo đà, trúng đòn…) + công cụ tự bắt dáng khoèo. Dùng MỖI KHI dựng / sửa dáng cho meme gắn khớp, vẽ tư thế mới bằng GPT, làm rối giấy, hoặc soát ảnh thấy tay chân kỳ.
---

# Form tư thế (mặt quay PHẢI)

Mẫu nhìn: `docs/notes/img/form-tu-the.webp` (hàng trên: hú · gầm · rình; hàng dưới: lấy đà · theo đà · trúng đòn). Số: `RG_FORM` trong `js/rig-limb.js`.

## 8 luật, sai 1 cái là thành khoèo
1. **Một chân đạp, một chân đỡ.** Chân đạp gần duỗi (gối 140–165°), chân đỡ gập (80–110°). Cả 2 gối cùng gập sâu = ngồi xổm bẹt. 2 chân gập y nhau = tượng.
2. **Gối luôn chĩa về phía mặt, khuỷu luôn chĩa ra sau / xuống**, cẳng tay gập về phía mặt. Ngoại lệ duy nhất: giơ tay sau đầu lấy đà.
3. **Hông quyết định dáng, đặt hông TRƯỚC.** Vươn cao (hú, đứng) hông ~0.74 chiều dài chân; tấn thấp ~0.6. Hông thấp mà thân đứng thẳng là khoèo ngay.
4. **Trọng tâm nằm giữa 2 bàn chân** (lấy đà: dồn chân sau · ra đòn: dồn chân trước). Rơi ra ngoài chỉ khi đang ngã / đang lao.
5. **Một đường lực** hình C hoặc S từ gót chân đạp → hông → ngực → đầu / vuốt. Hú: hông đẩy tới, ngực ưỡn, cổ ngửa, tay kéo ra sau. Trúng đòn: thân bật ra sau, tay văng TỚI trước.
6. **2 tay làm 2 việc khác nhau** (1 đánh, 1 thủ hoặc vung ra sau giữ thăng bằng). Không buông 2 tay sang 2 bên như con cua.
7. **Bàn chân ghim đất trong cả chuỗi** lấy đà → ra đòn → theo đà; chỉ hông, thân, tay di chuyển (trong bảng: `feet: '<dáng gốc>'`).
8. **Nhìn bóng đen vẫn hiểu đang làm gì**: tay đánh và đầu tách khỏi thân, không lấp nhau.

## Thêm / sửa dáng
0. ⭐ **Lấy từ người thật TRƯỚC, đừng đoán:** `tools/blender/nguoi_that.py` (người mẫu 3D + kho chuyển động CMU) cho dải ảnh + góc từng khung; bảng số và bài học (khuỷu còn gập lúc chạm, lưng gập tiếp theo đà, hai tay lệch pha): `docs/notes/nguoi-mau-3d.md`.
1. Dáng khó: vẽ 1 tấm mẫu GPT miễn phí (`tools/x/gpt-image.sh … --ref <nhân vật>`, câu lệnh ghi rõ "strict side view facing right, knees point forward, elbows point backward, balanced weight, strong line of action, limbs never splayed"). Đo góc trên mẫu, ĐỪNG đoán toạ độ.
2. Thêm 1 dòng vào `RG_FORM`: chỉ GÓC + TỈ LỆ, không px, để nhân vật nào cũng dùng được.
3. `tools/x/soat-dang.js` → phải ✅ hết (gối, khuỷu, cổ tay, chân với tới đất, trọng tâm, đối xứng).
4. Chụp từng dáng rồi NHÌN: số đúng mà ảnh kỳ thì ảnh thắng.
5. Chụp trong trận bằng `match-shot.js`: chân có trượt không, thanh máu có che mặt không.

## Nối vào nhân vật mới
⭐ (23/12, anh chốt) Nhân vật cần hoạt cảnh đẹp → GPT vẽ TỪNG KHUNG, ≥20 khung / chuỗi, 24 hình / giây: `docs/notes/khung-gpt-24.md`. Ghép khớp từ mảnh chỉ dùng khi chuyển động nhỏ.
`K` = bộ xương của con đó (`K` trong `tools/x/soat-dang.js` là mẫu) → `_rgForm('hu', K)` ra toạ độ hông, lưng, tay, chân + chiều khuỷu. Kéo dáng hiện tại về đó bằng `_rgLerp`, đừng nhảy thẳng.

## Bẫy đã gặp
- **Ảnh chân / tay phải có trục THẲNG.** GPT hay vẽ chân cong sẵn → lắp vào khớp là khoèo dù góc đúng, cổ chân lòi sau giày.
- Bán kính bo gối quá lớn = tay chân ống nước. Gối ~0.4 bề dày chân.
- Vệt sáng trắng ở khoeo gối gập vào là vỡ thành ô → làm tối vùng đó trong ảnh.
- Dáng vươn cao bị cụt mõm ở mép khung → vẽ thấp xuống trong khung (`oy`) rồi kéo lên lúc đặt vào sân; thanh máu phải theo.
