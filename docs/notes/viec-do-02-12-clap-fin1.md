# VIỆC DỞ 02/12 tối — chấm lại TOÀN BỘ âm thanh Final 1 bằng CLAP (anh: "chấm xong để đấy, note lại, mai sửa")

## Anh đã chốt (02/12)
- Phim KHÔNG thêm thanh máu. Nhạc phim = nhạc CÓ NHỊP. Chấm lại TOÀN BỘ tiếng Final 1 bằng CLAP — anh "chưa ưng tí nào" nhiều tiếng hiện tại.
- Đề xuất cắt nhịp từng cảnh: `docs/notes/de-xuat-final1-nhip.md` (mục thanh máu trong đó BỎ; phần cắt lấy đà vẫn chờ anh duyệt).

## Đã làm (Windows)
- CLAP cài ở `D:\tools\clap-venv` (torch CPU + transformers 4.44.2), mô hình ở `HF_HOME=D:\tools\hf-cache`.
- `tools/x/film-sfx-inv.js` → `out/fin1-sfx.json`: 277 mục tiếng / 99 file (film-fin1 22 · c5 9 · c6 18 · f2 25 · f3 67 · f1 45 · c4 53 · c7 38).
  ⚠️ film-fin1.js (c1–c3 + fin1yt) chỉ bắt được 22 mục, film-kenhintro.js 0 mục → 2 file này viết tiếng kiểu khác, cần sửa regex kiểm kê rồi chấm bổ sung.
- `tools/x/clap/fin1-desc.json`: 277 câu mô tả tiếng Anh (đúng thứ tự kiểm kê) — đổi phim / thêm tiếng thì chạy lại kiểm kê và sửa file này cho khớp số mục.
- `tools/x/clap-film.py` (đang chạy nền lúc dừng phiên) → `out/clap-fin1.md` + `.json`: điểm tiếng hiện tại, hạng trong kho, 3 ứng viên khớp hơn; cờ 🔴 / 🟡.
  Kho: assets/audio (493) + D:/tools/kenney-audio (255) + D:/tools/soundeffect-lab (38). Cache kho: `D:\tools\tmp\clap-cache\`.
- `tools/x/nhac-nhip.py`: đo BPM + độ rõ nhịp + đoạn nhịp mạnh nhất + CLAP (trống đánh nhau / metal / epic ngân chậm). Thử: Girei nhịp 7 (ngân, không hợp) · JJK Gojo vs Toji 61.
  CHƯA chấm cả kho nhạc.

## Kết quả lượt chấm (xong 02/12 16:48)
- `out/clap-fin1.md` + `.json` ĐÃ CÓ (gitignore). Cờ đỏ 190/277 → ngưỡng cờ quá chặt (lấy tiếng tốt nhất trong 786 file kho làm mốc nên gần như tiếng nào cũng "kém").
  Mai: chỉnh ngưỡng trong `clap-film.py` (vd đỏ = điểm < 10 HOẶC (hạng > 30 VÀ kém ≥ 15)), xem lại vài câu mô tả quá chung, rồi mới lọc bảng gửi anh.

## 03/12 (Windows) — ĐÃ LÀM mục 1 + 2 bên dưới
- Ngưỡng cờ mới: 86 đỏ + 60 vàng (trước 190 đỏ). Trang nghe + chọn: `tools/x/clap-nghe.py` → `out/clap-fin1-nghe.html` (chỉ trên PC). Anh chọn xong bấm Xuất → `clap-chon.json` trong Downloads → Claude thay đúng các chỗ đó.
- Kiểm kê: intro không có tiếng nào; film-fin1 chỉ sót 5 tiếng vine boom (nhãn ghép bằng code, cố ý) → không cần chấm bổ sung.
- CÒN: mục 3 (chấm nhạc; hỏi anh gắn nhạc vào phim hay chỉ đưa danh sách) + mục 4 (thay tiếng sau khi anh chọn).

## Mai làm tiếp (theo thứ tự)
1. Mở `out/clap-fin1.md` (không có = chạy lại lệnh dưới). Lọc cờ 🔴 → bảng gửi anh: cảnh · giây · việc trên hình · tiếng hiện tại (điểm) · 3 ứng viên. Anh nghe chốt rồi mới thay.
2. Sửa kiểm kê cho film-fin1.js + film-kenhintro.js, chấm bổ sung c1–c3 + intro.
3. Chấm nhạc: `nhac-nhip.py D:/tools/fin-mus assets/audio/<các bài SND_MUSIC> D:/meme-anime-lab-videos/mus_portals.m4a --out out/nhac-nhip.md` → đề xuất 1 bài có nhịp / trận (phim hiện `mus:[]`, anh tự lồng nhạc trong CapCut từ 23/11 — hỏi anh muốn em gắn nhạc vào phim hay chỉ đưa danh sách + đoạn cắt).
4. Thay tiếng anh duyệt + cắt gọn đuôi theo `lean-sound-02-12.md` → `film-lint` + `sfx-lint` sạch → xuất lại đúng cảnh đổi (`film-video.js`).
   Không tự thay tiếng khi anh chưa nghe (điểm CLAP chỉ để so ứng viên, không phải thang tuyệt đối).

## Lệnh (bash, Windows)
```
ELECTRON_RUN_AS_NODE=1 "/d/Microsoft VS Code/Code.exe" tools/x/film-sfx-inv.js . out/fin1-sfx.json
export HF_HOME='D:\tools\hf-cache' PATH="/d/tools/ffmpeg:$PATH" PYTHONUTF8=1
/d/tools/clap-venv/Scripts/python.exe tools/x/clap-film.py --inv out/fin1-sfx.json --desc tools/x/clap/fin1-desc.json \
  --lib assets/audio --lib D:/tools/kenney-audio --lib D:/tools/soundeffect-lab --out out/clap-fin1
```
(Mac: `~/tools/clap-venv/bin/python`, bỏ 2 kho ổ D hoặc trỏ kho Mac.)
