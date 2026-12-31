---
name: ve-anh-gpt
description: Claude TỰ VẼ ẢNH bằng GPT Image qua Codex CLI (gói ChatGPT anh đã đăng nhập, không API key) — vẽ lại ảnh meme gốc anh đưa lên PHÔNG XANH + nét hơn, thêm tư thế mới giữ đúng mặt nhân vật, nền / đồ vật / logo / texture cho phim. Dùng khi anh đưa ảnh meme mới, khi cần tư thế / sprite mới, hoặc khi phim cần ảnh mà trước đây phải nhờ anh vẽ ChatGPT. Mac + Windows.
---

# Vẽ ảnh bằng GPT (Codex CLI)

> ⭐⭐ (anh 17/12) VẼ KEY ANIME: đọc `prompts/CAU-LENH-CHINH.md` + mở mẫu đạt `tools/anime2d/ref/fin2/key1g_tach.webp` TRƯỚC. Ít nét, nền trống, đếm rõ số nét; hình dày đặc = trông AI = vẽ lại.

> ⭐ (31/12) Có 2 TÀI KHOẢN ChatGPT, `gpt-image.sh` tự chuyển khi hết lượt (chỗ đăng nhập + cách làm trên Mac: dòng 🎨⭐ trong CLAUDE.md, mục Ảnh / VFX). Vẽ nhiều tấm thì chạy song song 3 tấm được.
> 🔑 (31/12) Codex hết lượt → vẽ bằng khoá API: `tools/x/gpt-api.py` (chỗ để khoá + cách lấy cho Mac: dòng 🔑 trong CLAUDE.md, mục Ảnh / VFX).

## Quy trình anh chốt (9/11/2026) cho MEME MỚI
1. Anh đưa **ảnh meme gốc** (ảnh mạng, mờ, dính nền cũng được).
2. Em **vẽ lại đúng con đó trên phông xanh + tăng chất lượng** (`--ref ảnh_gốc --green`).
   ⭐ ĐÂY LÀ VIỆC CHÍNH (anh nhấn 9/11): xoá phông + tăng chất lượng. Làm tốt bước này là đủ cho đa số meme.
3. Thêm tư thế là TUỲ TỪNG MEME: chỉ vẽ tư thế mà CƠ CHẾ skill của con đó cần, theo đúng HƯỚNG DẪN anh mô tả — không tự vẽ thêm ngoài ý anh.
   Khi vẽ thì **thêm tư thế** — LẤY ẢNH VỪA VẼ Ở BƯỚC 2 làm `--ref` (không lấy ảnh gốc mờ) để mọi tư thế cùng một bản vẽ.
4. Tách nền → khung game: skill `tach-nen-anh` (`tools/x/gkey.js`). Gửi anh bảng ảnh duyệt trước khi nối vào code.
Anh vẫn là người duyệt cuối; ảnh anh tự vẽ gửi tới thì dùng ảnh anh, không vẽ đè.

## ⛔ KHÔNG PHÁ VỠ NGUYÊN GỐC MEME (anh dặn 9/11)
- 🚫 (anh 28/12, THAY việc tự vẽ thêm tư thế) HẠN CHẾ vẽ lại meme + tư thế: "nó làm hỏng nguyên tác meme". Mặc định = ẢNH GỐC tách nền; cần cầm đồ thì vẽ riêng món đồ rồi đặt lên ảnh gốc. Chỉ vẽ tư thế khi anh bảo.
- BẢN CHẤT: vẽ lại CHỈ được đổi **GÓC NHÌN** và **TƯ THẾ**. Mọi thứ khác giữ y ảnh gốc; KHÔNG vẽ thêm chi tiết nào anh không yêu cầu
  (phụ kiện, vết / hoa văn mới, màu mới, trang trí, hiệu ứng, đồ vật nền).
- Giữ đúng mặt, dáng, cơ thể, màu, đồ vật của meme gốc. KHÔNG thêm tay / ngón / chân người, không thêm chi thừa, không thêm quần áo / đạo cụ ngoài ảnh gốc
  (trừ khi anh dặn rõ, vd áo Akatsuki cho dạng Pain). Mèo = 4 chân mèo, đệm chân tròn.
- `gpt-image.sh` đã TỰ KÈM câu cấm này mỗi khi có `--ref`. Vẽ xong vẫn phải SOI ảnh: lộ tay người / dáng lạ → vẽ lại, không đưa anh ảnh lỗi.

## Lệnh
```bash
bash tools/x/gpt-image.sh "<câu lệnh tiếng Anh>" <ra.png> [--ref a.png]... [--green] [--size 1024x1024] [--effort low]
```
- Chạy NỀN (`run_in_background`). Đo 9/11: 45s–3 phút / ảnh. Ảnh ra ~1254px, PNG RGB (không trong suốt → luôn `--green` cho nhân vật).
- Ảnh nháp để ở scratchpad hoặc `_source/` — KHÔNG commit ảnh nháp; chỉ commit khung đã tách nền vào `assets/`.
- Cạnh ảnh có `<ra>.prompt.txt` ghi câu lệnh đã dùng → vẽ lại / chỉnh từ đó.
- Windows: gọi bằng Git Bash (`bash tools/x/...`), KHÔNG cần node.

## ⛔ Giới hạn dùng GPT cho NỀN / HIỆU ỨNG (anh dặn 17/11)
- GPT chỉ để vẽ khung LAYER DƯỚI CÙNG (nền khung cảnh) hoặc vẽ hộ ASSET ĐƠN LẺ (1 vật). Không lạm dụng: không vẽ cả cảnh hoàn chỉnh, không vẽ VFX (chém, nổ, cột sáng, hào quang… làm bằng code).
- Mọi câu lệnh nền / asset phải chặn nét AI + chi tiết thừa + quá đà, luôn kèm: "simple, flat, minimal detail, clean shapes, hand-drawn anime cel shading, NOT AI art, no extra details, no glow, no texture noise, no clutter".
- Vẽ xong soi lại: thấy chi tiết lặt vặt / bóng loáng / kiểu tranh AI → vẽ lại đơn giản hơn.

## Viết câu lệnh
- Vẽ lại meme gốc: "Recreate this exact meme <tên> … same face, eyes, markings, colors, proportions … remove blur, compression noise and jagged cut-out edges; crisp detail".
- Tư thế mới: "Same <tên> as the reference image (identical face, markings, colors, realistic look), now FULL BODY … <tư thế>, facing left/right … Real cat paws, no human hands."
- Luôn ghi hướng mặt (game dùng mặt quay TRÁI/PHẢI theo từng meme), toàn thân trọn khung, chân mèo thật.
- Nhiều khung chuyển động → xin 1 SPRITE SHEET lưới đều (cùng cỡ, cùng đường chân, cách đều) trong 1 ảnh, rồi cắt cột bằng `gkey.js --x0 --x1`.
- Phim: nền / đồ vật / logo / texture VFX không cần `--green`; ghi khung (`--size 1536x1024` cho 16:9).

## Cài đặt (đã xong trên Windows của anh 9/11)
- PC Windows (ổ C gần đầy → để Ổ D, 9/11): Codex ở `D:\tools\codex-cli\pkg\`, dữ liệu Codex (đăng nhập + ảnh vẽ ra) ở `D:\tools\codex-home` (script tự đặt CODEX_HOME).
- Windows cài mới: gói đầy đủ `codex-package-x86_64-pc-windows-msvc.tar.gz` từ github.com/openai/codex/releases (kiểm sha256 với `digest` của API) giải nén vào `D:\tools\codex-cli\pkg\`
  — PHẢI là gói đủ: bản `codex.exe` lẻ thiếu `codex-code-mode-host.exe` → công cụ vẽ không chạy.
- Mac: `brew install codex`.
- Đăng nhập 1 lần — ANH tự làm trên trình duyệt: `codex login` (em có thể chạy lệnh để mở trang, anh đăng nhập). Kiểm: `codex login status` → "Logged in using ChatGPT".
- Windows chạy Codex ở chế độ chỉ đọc → Codex không ghi được file; script lấy ảnh từ `~/.codex/generated_images/<session id>/` (đã xử lý sẵn).

## Lưu ý
- Ăn quota ChatGPT của anh (không tốn tiền API) → không vẽ phí; nháp 1 ảnh, đạt rồi mới vẽ loạt.
- Lỗi "không ra ảnh": xem log in ra (hết quota / bị từ chối nội dung / mạng).
- Cờ `-i` của codex nhận NHIỀU file → câu lệnh phải đứng TRƯỚC `-i` (script đã làm đúng).
