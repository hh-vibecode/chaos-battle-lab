# VIỆC DỞ 09/12 — Depressed Cat: kết liễu 2 "Chibaku Tensei" (anh dặn tối 09/12: mai làm nốt)

## Anh yêu cầu
"Thêm cho Depressed 1 chiêu kết liễu mới, Chibaku Tensei: chấn vỡ sàn đấu thành nhiều mảnh, tụ lại vào meme địch, bao bọc thành viên thiên thạch tròn. Xong thế là win. Toàn bộ trong khoảng 3–4s."
Mẫu: 2 GIF trên Desktop (`naruto-naruto-shippuden.gif` (đá dồn thành khối), `caminho-deva-naruto.gif` (lõi đen viền sáng bay lên, đất bứt lên bay theo)) + YouTube pnaQOmiIntI 0:54–1:08 (sàn nứt mảng đa giác → mảng to nhấc bổng → bay vào khối cầu tối có vết nứt → đá đập dồn lên mục tiêu tới khi bọc kín).
Bảng khung đã cắt: `out/review/chibaku/ref-*.jpg`. Bản tải về: `D:\tools\tmp\cbl-work\cbt\ref\` (GIF, `yt.mkv`).

## Em tự chốt (anh chưa dặn)
- Đủ 5 stack: 50% Shinra Tensei (cũ) / 50% Chibaku Tensei — cho video đỡ lặp. Ép khi quay: `window.DP_FIN='cb'|'ps'`.
- Chibaku chỉ khi còn ĐÚNG 1 địch (trận đông → Shinra như cũ).
- Sau cảnh: mảng sàn dưới chân Depressed Cat ở lại (đảo nhỏ giữa vũ trụ), khối thiên thạch treo tới hết trận.

## Đã có (Ver 954, CHƯA nối vào game — chưa chạy thử lần nào)
- `js/chibaku.js`: toàn bộ cảnh ~3,65s (bảng nhịp `CB_T`): lõi đen bay lên chỗ địch · sàn nứt Voronoi lan từ chân địch · địch bị hút lên tâm lõi (`e._cbHeld`) · mảng sàn cắt từ CHÍNH hình sàn (chụp màn, lọc bằng `_floorCache`) bứt lên lộ bề dày đá rồi bay vào, dán quanh lõi (đến trước = vành ngoài, cuối cùng che mặt) · nhịp ép 2,95s · chết 3,2s · chữ mực "Chibaku Tensei" (cùng kiểu Shinra) · tiếng đá dồn mỗi 3 mảng.
- `assets/audio/cb_chibaku.mp3`: giọng "Chibaku Tensei" (myinstants, 0–1,35s, -19,4 LUFS / đỉnh -8,6).

## Còn phải làm (theo thứ tự)
1. `index.html`: thêm `<script src="js/chibaku.js?v=…"></script>` cạnh `js/wizardcat.js`.
2. `js/game.js`:
   - `AUDIO_SAMPLES` + `cb_chibaku`; `SND_LUFS` `cb_chibaku:[-19.4,-8.6]`; `SND_NO_PITCH` (giọng); `js/asset-groups.js` thêm file vào nhóm depressedcat.
   - `_dpLamentTick` (~dòng 25005): `if(frSeq) this._psPending=true; else _psStart(this);` → trước đó `this._dpFin=_dpPickFin();`, đổi `_psStart(this)` thành `_dpFinGo(this)`; dòng ~24990 (`_psPending`) cũng gọi `_dpFinGo` và thêm `&& !cbCine`.
   - Dòng ~27844 (`takeDamage` kêu khóc): thêm `&& !cbCine`.
   - Tick: `_cbTick();` sau `_psAfterTick();` (~22722). Vẽ: `_cbDrawUnder();` sau `_psDrawUnder();` (~32095), `_cbDraw();` sau `_psDraw();` (~36792).
   - Khung Pain (~28872): điều kiện thêm `|| (cbCine && cbCine.f===this)`.
   - `_hardCC(f)` (~15586): thêm `|| !!f._cbHeld` → địch bị hút đứng 1 khung (soát 2 khung cách 0,3s).
   - 3 dòng reset trận (chỗ có `_wzReset();`): thêm `_cbReset();`.
3. Chạy thử: `tools/x/match-shot.js out/review/chibaku/shots --p "depressedcat:popcat" --at … --do "1:(()=>{const f=fighters.find(x=>x.type==='depressedcat');f._dpFin='cb';_dpFinGo(f)})()"`, chụp dày 1,1–5s; soát: mảng có lẫn nền trời không, mảng bay mượt, khối cầu tròn kín che hết địch, đảo dưới chân Depressed Cat, thanh máu, sân `space` + `noel`.
4. Nghi ngờ cần xem kỹ: thanh máu địch bị khối cầu che (luật "thanh máu không biến mất"); camera 1vs1 đang zoom thì ảnh chụp sàn có khớp không; trận có Friend (`frSeq`) chờ đêm tan.
5. Ghi vào `docs/notes/memes.md` mục Depressed Cat, phát hành, `don-review.js --hen chibaku`, xoá `D:\tools\tmp\cbl-work\cbt`.
