# Rig Trollge (Troll Face dạng 2 — anh 10/12/2026)
Chạy trong thư mục này (python3 + numpy + Pillow + scipy + opencv):
1. `python3 cut.py ../../_source/trollge/parts.png` → p00..p09.png (10 bộ phận tách nền từ bảng GPT; `_source/` không commit — mất thì vẽ lại bằng skill ve-anh-gpt, câu lệnh trong `parts.prompt.txt`).
2. `python3 export.py` → `assets/img/trollface/TG_PARTS.webp` + `tg_rig.json` (bộ phận + góc khớp các tư thế khoá) → dán JSON vào `TG_RIG` trong `js/trollge.js`.
- `rig.py`: tìm khớp trên từng bộ phận · `eng.py`: dựng tư thế (IK 2 khúc, LW/TW = độ dày tay chân / thân) · `keys.py`: tư thế khoá (biến hình M · vả A · tóm GR).
- Game tự giải IK bước chân lúc bò (chân cắm tường) — chỉ tư thế khoá là sinh ở đây.
