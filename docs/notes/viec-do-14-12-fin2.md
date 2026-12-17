# Việc dở: Final Part 2, đoạn kết (cập nhật 14/12/2026)

> 📺 (17/12) Trạng thái từng cảnh xem tab Studio trên Lab (`lab/studio.js doc`). Anh 17/12: các cảnh 1A–1E "tạm ổn"; 1F (laze) + 1G (Gigachad hoá Titan) làm lại bằng AI.

## Cách làm (anh chốt 14/12 chiều)
- "làm từng phần 1 thôi, từng đoạn 1, chứ cả phim hơi khó, làm từng phần t thấy okê mới làm tiếp".
  → Mỗi lần CHỈ dựng 1 đoạn ngắn (~5–12s), xuất 1 file riêng, đưa anh xem. Anh OK mới sang đoạn sau. Không viết code trước cho cả cảnh.
- ⛔ (anh 14/12 tối, SỬA dòng cũ: "đánh nhau cảnh này k anime đâu · cảnh hoá chao mới bắt đầu dùng mà · lẫn à · xài gốc thôi") CẢNH 1 TOÀN BỘ dựng KIỂU CŨ bằng ẢNH MEME GỐC, kể cả Chill đấu Depressed (1C, 1D).
  2D vẽ tay CHỈ bắt đầu từ cảnh CHILL HOÁ CHAOS (cảnh 2) trở đi (anh sửa 17/12: bắt đầu sớm hơn, từ cảnh 1E triệu hồi Friend). 6 hình GPT vẽ cho bản 1C anime cũ đã bỏ (cất ở `D:\tools\tmp\cbl-work\fin2c1\bo-anime-1c\`, không vào repo).
- Máu / vết thương: có nhưng nhẹ nhàng. Gigachad: laze bắn mất nửa người rồi tan dần thành tro; lúc hồi sinh chạy ngược lại.
- Không nhạc nền (anh tự lồng), không giọng, chữ chỉ có tên chiêu. Không tự nối file.
- Kịch bản + bảng phân cảnh: `prompts/kich-ban/fin2-ket.md`.

## Cách làm cho chuẩn anime (anh chốt 14/12 tối: "2 3 là auke")
- Học từ video "Astra Motion Study" anh gửi (nhân vật 3D, động tác bóc từ võ sư thật, vệt vũ khí tính từ mũi vũ khí). Không bê 3D vào, chỉ học: dáng thật, nhịp thật, góc máy thật.
- **Cách 3 (mọi đoạn):** anh gửi cảnh anime / phim mẫu + mốc giây → Claude ĐO NHỊP từng khung (shot dài bao lâu, mỗi hình giữ mấy nhịp, impact ở nhịp nào, máy rung / lia lúc nào) → dựng đoạn của mình đúng bảng nhịp đó.
- **Cách 2 (chỉ nhịp cao trào của đoạn 2D):** GPT vẽ 6–8 hình cho 1 cú (lấy đà, smear, chạm, theo đà, nảy lại), mỗi hình đưa 2 ảnh mẫu: khung trong cảnh mẫu (lấy dáng + góc) + model sheet (lấy mặt + nét). Soát mặt từng hình, lệch thì vẽ lại.
- KHÔNG làm cách 1 (AI thay nhân vật trên đoạn anime mẫu, thuê GPU): anh không chọn; chép nguyên cảnh anime khác còn dễ dính bản quyền YouTube.

## Cảnh 2 (anh dặn 14/12 tối)
- Đoạn Chill hoá Chaos phải chêm CẢ 4 đoạn UNO No Mercy của Kho VFX, Chill tấn công / Depressed ăn đòn, effect giữ nguyên càng tốt → `docs/notes/fin2-chaos-no-mercy.md` (bảng xếp nhịp đề xuất + việc phải xử lý: khung dọc, chữ cháy cứng, người thật, rủi ro bản quyền).

## Đã có
- `tools/anime2d/ref/fin2/`: KB01–16 (khung phác), nền `bg_plain`, `bg_city`; hình 2D phông xanh: chill_model / dash / punch / knee / windup / chained, chud_model, pain_strike, giga_back (lưng, dang tay, dùng làm bóng đen); `chill_wrist` (cận cổ tay bị xích, cả khung dọc).
  Depressed 2D: `ref/painmeow_*` (model, raise, eyes, block, hit). block + hit vẽ nhìn PHẢI → Depressed ở bên phải thì `flip()`.
- `tools/anime2d/a2d.py`: thêm `A2D_HD=1` (1080p), hệ số cỡ `U`, `px()`, `odd()`. File cảnh mới viết số theo khung 720p rồi nhân `U`.
- `tools/anime2d/cu.py`: bộ dựng KIỂU CŨ trong python: `S()` / `good()` (meme ảnh gốc nướng tông), `stage()` (trời đỏ + mặt đất Part 1), `stamp`, `puff`, `soft`, `glowdot`, `slash`, `embers`, `cin` (hậu kỳ), danh sách `GOOD` + quỷ `DM`. Mới chạy thử nhanh, chưa dùng cho đoạn nào hoàn chỉnh.

## Chia cảnh 1 thành đoạn (làm lần lượt) — anh 14/12 tối: cảnh 1 phải 60–70s ("ngắn kia sợ hơi ngắn")
- Anh dặn: tia laze (1F) phải xử lý CĂNG · Chill vs Depressed (1C, 1D) = phân cảnh TỐC ĐỘ CAO, Chill là THUẦN VẬT LÝ (không năng lượng / phép, chỉ đấm đá, lực, tốc độ).
- Anh dặn: SIZE chuẩn mọi thứ — tỉ lệ, góc máy, khung hình lớn. Đoạn cũ dùng luật cỡ chung: cao = (chân − chân trời) × C(shot) × SZ(meme) (Buff Doge ×3, Gigachad ×1,7, quỷ theo bảng). Xuất 1080p (`A2D_HD=1`).

| Đoạn | Shot | Kiểu | Trạng thái |
|---|---|---|---|
| **1A (~8,2s)** | trắng (nối BÙM Part 1) → MẶT CƯỜI Friend khổng lồ chiếm trời, lia dọc xuống thân → 2 phe lao vào dưới chân nó (3,5s) → hàng đầu phe thiện chạy (1,5s) → hàng đầu phe ác chạy (1,5s) → máy thấp, 2 con đầu lao vào + biển quân phía sau dồn tới (1,3s) → CHẠM: loé trắng + impact 2 màu → trắng, chuyển cảnh luôn (anh 14/12: không làm shot đông người sau va chạm) | cũ | ĐÃ DỰNG `tools/anime2d/canh_fin2_1a.py`, bản sửa lần 2 → ANH DUYỆT 14/12 ("auke tiếp đi") |
| **1B (~7,5s)** | 3 cặp, mỗi cặp ~2,5s: Berserk chém đôi quỷ brute (khói đen) · Bat ném bom, Pop "POP" thổi ngược lại · Buff Doge haki đấm trúng kiếm laze Catvader, Catvader trượt lùi → impact 2 màu → trắng sang 1C. ⛔ (anh 14/12) BOXING KHÔNG có trong cảnh 1 — Boxing chỉ đánh ở CẢNH CUỐI (chui ra từ Kamui) | cũ | ĐÃ DỰNG `tools/anime2d/canh_fin2_1b.py`, bản bỏ Boxing (Desktop: "Final Part 2 - canh 1B (thu).mp4") → chờ anh duyệt |
| **1C (~14,2s)** | Chill lao xuyên đám quỷ, húc văng → cận mặt Depressed, mắt tím toả vòng → Chill lấy đà lao ĐẤM, Depressed rạp người trụ, trượt lùi → Depressed lao vuốt, vuốt chém trúng BÓNG MỜ (Chill đã lùi ra) → tràng đòn cắt 4 nhịp → bật ra đứng nhìn nhau → ngả người lao lại → ĐẤM trúng mặt, Depressed bay văng → đâm xuống đất xa (Chill tiền cảnh ngược sáng). Ảnh gốc: Chill đứng / Chill bay đấm (skill1) · Depressed bán thân / rạp / bay / ngẩng | cũ | ĐÃ DỰNG `canh_fin2_1c.py` (Desktop "canh 1C (thu)") → chờ anh duyệt |
| **1D (~7,3s)** | Chill ngả người, bật nhảy đuổi theo → vung cú lớn giữa không → xích quất tới từ phía trước quấn cổ tay → KHỰNG (loé + impact) → cận cổ tay xích siết, tia lửa → giằng xích giữa không → bị giật rơi xuống, LÙI MÁY lộ Chud (FIN_F1_CHUD_K3) ghì xích | cũ | ĐÃ DỰNG `canh_fin2_1d.py` (Desktop "canh 1D (thu)") → chờ anh duyệt |
| **1E (~12s)** | Depressed giơ mảnh vỡ → cận mảnh, mắt vàng + hồng mở ra → cái cười của Friend rực tím → tụ cầu ở mồm, đá bị hút lên → 3 nhóm meme ngẩng nhìn → Chill bị xích trong ánh tím → cầu co lại 1 điểm | cũ | ĐÃ DỰNG `canh_fin2_1e.py` (Desktop "canh 1E (thu)") → chờ anh duyệt |
| **1F (~11,4s)** | LẶNG 0,5s → bắn → tia cắt dãy nhà (tháp `FIN_F1_TOWERS`) → rãnh đất lao về máy → bóng Chill → bóng Gigachad nhảy vào dang tay chắn → vòm nổ siêu toàn → trắng. LAZE CĂNG. Nổ kiểu Bom Vĩ Thú (xem "Nhớ khi dựng"). Bóng Gigachad lấy từ ảnh gốc | cũ | ĐÃ DỰNG `canh_fin2_1f.py` (Desktop "canh 1F (thu)") → chờ anh duyệt |

- `cu.py` 14/12 tối: trời làm lại đúng cuối Part 1 (dải màu + 3 lớp cụm mây dày ngồi trên chân trời, `_clump` / `_strip`); thêm tông `friend`. Bụi kiểu cũ: truyền `col=(64,46,52), lit=(150,104,92)` (không hồng); tường bụi = 1 bầu dục mềm + cuộn chồng dày (từng cục rời nhìn như bong bóng).

## Nhớ khi dựng
- ⛔ (anh 14/12) Blender: BỎ vòng bụi sóng chấn (`--surge 0`) + KHÔNG dùng tấm mẫu cũ `VFX_BOOM_SIM_FIRE/PURPLE` nữa (chi tiết `docs/notes/luong-phim-blender.md` mục 4).
- 💥 (anh 14/12 tối, gửi https://www.youtube.com/watch?v=ioCsijlkSRo Bom Vĩ Thú: "t muốn nó nổ như này") NỔ cảnh 1 = kiểu Bom Vĩ Thú, vẽ code, KHÔNG Blender:
  khối cầu KEM TRẮNG tô phẳng, mép đỏ / cam mỏng + quầng, tia sét xanh toả lúc mới nổ; vòm lớn: NHỊP TỐI chỉ còn đốm sáng 4 tia → cầu mọc trên chân trời, vỏ vòm trong mờ xanh,
  vệt gió cong trắng, vành dẹt như Thổ tinh (nửa sau SAU cầu, nửa trước TRƯỚC cầu), đất đá tiền cảnh thành bóng đen → loé trắng → cận cầu khổng lồ, chân cầu liếm lửa răng cưa
  → mép lửa cam răng cưa quét qua mặt đất → trắng. Nổ nhỏ bám đất = cầu + đá ĐEN bắn hình nan quạt phía trước chân. Hàm: `cu.cel_ball / star_flare / ring_band / wind_arcs`, `pop()` trong canh_fin2_1f.py.
- (anh 14/12) TIA LAZE Friend: tích tụ -> bắn TIA NHỎ -> BÙNG thành tia to, quét qua NHIỀU KHUNG, đi tới đâu mặt đất + không khí bật tung tới đó.
  Màu theo ảnh mẫu anh gửi: quầng hồng tím phủ khung, thân đỏ hồng mép rách, lõi trắng, SỌC ĐEN rách chạy dọc thân (`beam()` trong canh_fin2_1f.py).
- Phe thiện bên TRÁI nhìn phải, phe ác (Depressed, Catvader, Chud, Mlem, Ninja, Bat, Evil Gary, quỷ) bên PHẢI nhìn trái.
- Ảnh gốc quay trái phải lật cho phe thiện: chillguy, samuraicheems, kingcheems, chonkydog, breadcat. Khung Berserk / Ninja trong `assets/img/cine` chém sang TRÁI → Berserk lật.
- Friend dạng 1 KHÔNG mắt: muốn "sáng theo" thì cho 2 cái cười trắng rực tím.
- Mảnh vỡ trong lore = tảng pha lê đen có cặp mắt vàng + hồng của Friend mở ra (docs/mau-phim/film-l2pro.js, `sEye`).
- Windows: lệnh bash quá dài bị từ chối → viết file bằng Write rồi chạy lệnh ngắn.
- Python: `PYTHONUTF8=1 D:/tools/rea-video/.venv/Scripts/python.exe`. Nháp: `D:\tools\tmp\cbl-work\fin2c1\`.
- Chạy thử `cu.py` 14/12: tông meme + mặt đất đã giống Part 1. CẦN SỬA khi bắt đầu 1A: mây trong `sky()` ra sợi mảnh (phải là mảng mây cel dày như cuối Part 1), bụi `puff()` hơi hồng và phẳng.
