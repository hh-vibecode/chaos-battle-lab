# VIỆC DỞ 14/12 — Gigachad Titan (xong, còn cân dame) · Flower Cat + Flowery · Joninn Cheems kiểu Yasuo

Phiên Windows 14/12 làm. Máy nào làm tiếp cũng đọc file này trước. Xong phần nào thì đánh dấu ĐÃ LÀM ở đây, xong hết thì xoá dòng trỏ tới file này trong CLAUDE.md.

## Lời anh giao gốc (14/12, nguyên văn)
> - thêm flowery và tiếng hô janora xuất hiện cùng flower cat, cho flowery xuất hiện và đá vào bông hoa hô janora khi bông hoa ở gần flower cat, đá như đá banh để hoa văng nhanh hơn và hướng về phía flower cat. Hoạt cảnh skill cũng cần thay lại, cho lẹ hơn, trông uy lực và flowery hơn, thay vì như hiện tại hơi giống jojo, sound cũng cần sửa lại.
> - jonin cheems thay đổi hình dạng, nó sẽ có skill như yasuo. Hiện vệt kiếm xong q 1 đường kiếm thẳng. Mỗi lần xài 2 q kiếm sẽ phát sáng, lần q tiếp theo thay bằng lốc cuốn và xoáy, và rơi meme địch xuống, choáng 1s. Mỗi 7s, có thể kẻ 1 đường kiếm tạo thành tường gió, chặn toàn bộ tia đạn bắn tới. Lồng sound hasagi khi bắn lốc. Vẫn xài chiêu cuối kết liễu, thay mốc thành nhỏ hơn 150, làm nhanh hơn, ngay khi địch còn 150 máu hoặc ít hơn thì lướt qua sau lưng địch, nói nhanh omae wa mou shindeiru, xong cut đôi cả meme địch lẫn phần sàn nó đứng.
> - gigachad h k to lên nữa mà khi nhận 20 đòn tấn công nó mới có khung sét đánh xuống và nó hoá to, bốc khói như anime aot. … (đã làm, xem mục 1)

## 1. Gigachad Titan — ĐÃ LÀM (Ver 1023, `js/gigatitan.js`)
- Hoá Titan khi ăn đủ 20 đòn HOẶC còn ≤50% máu (cái nào tới trước, CHỈ 1 LẦN — cờ `_gtDone`, anh dặn "tránh nổ biến thân 2 lần").
- Biến hình 2s (anh: mọc như mẫu Eren hoá titan): xương → gân → thịt → da mọc LẦN LƯỢT, mỗi lớp mọc TỪNG ĐOẠN từ lõi thân toả ra (`GT_SEG`, `GT_PH`), thớ thịt đỏ bắn ra + tàn lửa cam, hơi nước, gầm + nhạc AOT.
- Đòn đánh: GIỮ NGUYÊN form ảnh gốc (anh chê tay cắt rời gắn khớp → đã bỏ). 2 khung GPT vẽ giữ thân, chỉ đổi tay: `GT_RAISE` (chụm tay qua đầu) → `GT_SLAM` (gập người dộng nắm tay xuống), cả người nghiêng chéo về phía địch (kiểu Titan Cat). Anh duyệt: "nện thế là ok rồi".
- Dame cú nện 300 (× buff +2%/đòn), ~0.6s/cú, tầm |dx| ≤ 0.5H, chỉ nện địch dưới chân.
- ⏸️ CHỜ ANH CHỐT: thử 2 trận tự nhiên Gigachad thắng cả Pop Cat (18.15s, lật kèo) lẫn Huh Cat (14.38s). Anh từng nói "đánh với Huh thua là đúng" → hỏi anh có hạ dame (300 → ~200) để thua Huh Cat không. Anh chưa trả lời.
- Ảnh duyệt `out/review/gigachad-titan/` (chỉ trên PC, tự xoá 15/12 chiều).

- (anh 15/12 "nhạc chậm quá, còn 1 hit nữa hoá thì cho nhạc luôn") Nhạc XL-TT tách 2 khúc: `gc_aot_rise` (dâng, bỏ đoạn im đầu) bật khi còn 1 đòn là hoá (`_gtRiseCheck`: máu − dame đòn vừa ăn ≤ 50%, hoặc còn 1 đòn là đủ 20) → hoá Titan thì ngắt, vào thẳng `gc_aot_theme` (cao trào, to ~3s rồi nhỏ).
  Đo video seed 2 vs Huh Cat: khúc dâng 9.39s, cao trào 11.34s. Đòn cuối tới nhanh (Pop Cat) thì khúc dâng chỉ ~0.4s.

- (anh 15/12 tối, sau trận Gigachad vs Battle Cat) Dame gốc cú nện / cú đấm titan 300 → 100 (`GT_DMG`).
  Titan KHÔNG chỉ nện dưới chân nữa: địch ở NGANG (bên trái / phải) → ĐẤM bằng ảnh đấm thẳng gốc `GC_PUNCH_STRAIGHT` (đặt khớp khung titan: `GT_POSE.PUNCH`, lật ngang khi đấm sang trái).
  Sân dọc hẹp (W ≈ 0.56H) mà tay titan dài ~H → `_gtPunchAim` thử góc nghiêng thân × trượt thân (≤ 0.35H) cho CẢ CÁNH TAY (vai → nắm đấm) quét trúng địch; trúng thì văng lùi theo hướng đấm (`_jyKnock`).
  Nhạc AOT TO SUỐT (bỏ đoạn nhỏ dần tôi sẵn trong `gc_aot_theme.mp3`) + `SND_MUSIC_BOOST` +4 dB cho `gc_aot4` / `gc_aot_theme`.
  Dạng thường: bỏ tiếng nổ Râu Trắng (Boxing Cat) — chỉ `hit_heavy` gọn.

## 2. Flower Cat + Flowery — ĐÃ LÀM (15/12, PC, `js/flowery.js`)
- Flowery = nhân vật Deltarune Chapter 5 (anh gửi ảnh tìm Google 15/12). Ảnh = SPRITE GỐC từ deltarune.wiki (anh: "lấy hình chuẩn, chỉ điều khiển nó đá, không cần vẽ tư thế"):
  `assets/img/flowercat/FW_IDLE` (battle idle 5 khung, áo choàng bay) · `FW_RUN` (overworld running 8 khung) · `FW_LEAP` / `FW_KICK` (2 khung tách từ chiêu Jarona, bỏ vệt xanh + cây).
- Thả hoa (anh 15/12): giây ~1.2 Flowery lao tới góc xa nhất tay giơ hoa → giây 1.5 thả → giây 2 hoa chạm sàn rồi mới trôi. Sau mỗi lần Siêu Việt cũng 2s (trước 3s).
- Đá hoa: hoa trôi tới gần Flower Cat (< 42% cạnh ngắn sân) → Flowery lao ra, hô "Jarona" (`flower_jarona`), ĐÁ hoa → hoa vút thẳng về Flower Cat (bám chủ, xuyên mọi thứ); vướng ĐỊCH trên đường → 69 dame (anh 15/12).
- Hiệu ứng tấn công = đúng chiêu Jarona trong game: bóng ảnh XANH DƯƠNG ĐẶC (#003ce5) đuổi theo thân lúc lao / đá + vệt cung xanh; hoa bị đá có vệt bóng xanh.
- Siêu Việt làm lại (bỏ vũ trụ / ∞ / đường hầm / bóp méo xoay khung kiểu JoJo): đứng hình 0.67s (trước 2s) — hoa khổng lồ nở trên sàn + cánh hoa xoáy hút vào → 0.55s BÙNG: chớp hồng, cánh hoa nổ khắp sân, mỗi địch nở hoa trên người + dame.
  Tiếng mới tự trộn (`flower_transcend.mp3`: tiếng phép myinstants "anime magic" + nổ trầm Kenney + "magical twinkle"), nổ đúng 0.55s. CLAP "powerful magical burst" 40 (cũ 10).
- Cân: thêm Flowery → hoa về nhanh, dame vs Pop Cat 1867/25s (quá mạnh) → hạ dame Siêu Việt 350 → 200 → 1067 (chuẩn). Thắng Huh Cat 3/3 (22–25s). Anh muốn giữ 350 thì phải chỉnh chỗ khác (vd Flowery đá muộn hơn).
- Ảnh duyệt `out/review/flowercat/` (PC).
- (anh 15/12 tối) Flowery SỐNG TRÊN PHẦN TÊN: bình thường đi lại trên dòng tên dưới của tiêu đề (`_fwRow`: y = -W·0.11, x 0.2–0.8W; nhỏ còn 60% như ở xa, `FW_TITLE_SC`).
  Hết hoa → đi / nhảy dọc dòng tên tới ngay trên điểm rơi (x kéo vào trong dòng tên), giơ hoa, THẢ từ trên tên → hoa rơi 0.5s chạm sân đúng hết hồi 2s.
  4s mới NHẢY XUỐNG đá hoa 1 lần (`FW_KICK_CD` 240) rồi nhảy ngược lên tên. Logic chỉ dùng toạ độ cố định (seed sim = quay); cỡ chữ thật `_uiNameFs` chỉ để vẽ chân đặt trên mặt chữ.
- (anh 15/12 tối "hiệu ứng không đủ hoành tráng, muốn toàn màn") Siêu Việt TOÀN MÀN: cả màn ửng hồng + mép tối tím, hoa khổng lồ (2 lớp xoay ngược) nở tràn kín khung hình,
  cánh hoa từ mép màn xoáy hút vào → bùng: loé cả màn (≤0.6, thanh máu vẫn thấy) + bão 90 cánh hoa tràn qua mép + mưa cánh hoa rơi khắp màn; hoa nở trên NGỰC địch (không che mặt).
  Cân sau khi đổi: 1067 dame / 25s vs Pop Cat (chuẩn), thắng Huh Cat 4/4. Ảnh: `out/review/flowery-title/`, `out/review/flower-fullscreen/`.
- (anh 15/12) Joninn kết liễu: "omae wa mou shindeiru" dứt là tiếng chém Zoro (`zoro_blade`, myinstants rononoa zoro) — đo video: đỉnh tiếng 22.50s = đúng khung xẻ đôi (Ver 1034).

## 3. Joninn Cheems (`samuraicheems`) kiểu Yasuo — ĐÃ LÀM (15/12, PC, `js/joninn.js`)
- Hình: ảnh gốc + áo choàng xanh đậm (GPT sửa đúng 1 chỗ, giữ khung 640×609), bản rút kiếm `SM_NOHILT` cũng có áo choàng. Ảnh kết liễu `rageAvatarUrl` giữ nguyên (không dùng nữa).
- Q = đâm thẳng 60 dmg (tiếng `jy_q`, cắt từ YouTube "Q de Yasuo"). Đủ 2 Q → kiếm quấn gió sáng + 2 hình thoi dưới chân. Q3 = lốc bay thẳng 90 dmg, "Hasagi" + `jy_tornado`, cuốn địch tung lên rồi rơi, choáng 1s (`_jyAir` trong `_hardCC`, thanh máu bay theo).
- Tường gió mỗi 7s (`CD_OF` = `_jy.ww`): dựng khi có đạn địch bay tới, chặn đạn mảng `projectiles` + `CV_SYS`. ⚠️ CHƯA chặn tia laser / beam (không phải vật bay) — báo anh nếu muốn.
- Kết liễu địch ≤150 máu: lướt XUYÊN qua ra sau lưng (sát tường thì xoay hướng tìm chỗ đáp), "omae wa mou shindeiru" nói nhanh 1.5× (`jy_omae_fast`), quay lưng, tra kiếm → (anh 15/12 "cắt chuẩn theo nhát chém lướt qua") địch bị xẻ đôi theo ĐÚNG đường lướt (lướt lên = xẻ dọc, lướt ngang = nửa trên trượt khỏi đường cắt, lướt chéo = xẻ chéo), 2 nửa tách ra rồi ~1s sau TAN BIẾN; sàn xẻ 1 khe theo đúng đường đó suốt từ mép sân này sang mép kia (lỗ thật `_floorHoleFns`, lộ nền canvas).
- (anh 15/12 chiều, sửa thêm) Kết liễu CHỈ khi đủ 2 điều kiện: địch ≤150 máu + phía SAU địch (theo hướng Joninn → địch) còn chỗ trống → đóng băng địch, lướt XUYÊN QUA người nó (ở dưới thì lướt lên, bên phải thì lướt sang trái…), lệch tối đa 0.25 rad; không có chỗ thì đánh tiếp (`_jyExecPath`).
- Q: thân NGHIÊNG về phía địch + mũi kiếm chĩa ĐÚNG hướng địch (`_jyLeanRot`, `_jySwordLocal`); trúng Q = đòn gần → địch VĂNG LÙI theo dame đúng hướng mũi kiếm (`_jyKnock`, cùng hằng số `_hitReact`). Lốc = khống chế → KHÔNG lùi (anh: "cái k lùi chỉ áp dụng cho cc").
- VFX nâng cấp kiểu LoL: Q = mũi giáo gió lõi trắng viền xanh + 4 vệt gió + sao loé ở mũi · lốc = phễu gió trong mờ, dải gió xoắn xoay (trước sáng / sau mờ), chân cuốn bụi · tường gió cong phồng về phía đạn, mọc từ giữa ra, dải gió chảy lên, đỉnh gợn, tan dần.
- Bị lốc: vọt lên → LƠ LỬNG XOAY ~2.5 vòng → rơi phịch (64 nhịp) rồi choáng 1s; ảnh vẫn 1 khung, chỉ xoay cả ảnh.
- Bỏ gạt đạn ngẫu nhiên cũ (`_smRoll` trả false). Thử: thắng Pop Cat 2/4. Video thử `out/review/joninn/Joninn vs Pop Cat test.mp4` (PC).
- (anh 15/12 "effect slash lực hơn, tham khảo Zoro OP") Nhát kết liễu làm lại (`jyZ`, `_jyZUnder` / `_jyZOver`), học nhịp Zoro chém King (youtube 8o2XpW0_sp8, 0:14–0:24): lướt xong cả khung tối đen + 1 vệt neon xanh ngọc dưới chân địch
  → sợi sáng trên người địch phình dần → đúng tiếng `zoro_blade`: 2 khung tranh mực (trắng / đen, khựng hình 6 nhịp) → lưỡi chém khổng lồ xé ngang màn + sáng phụt 2 bên + mảnh sáng văng → 2 nửa tách ra, tối tan dần.
  Lúc `jyZ` đang chạy thì tắt 2 lớp loé trắng theo khung sân trong game.js (lộ ô vuông xám). Ảnh `out/review/joninn-slash/`.
- (anh 15/12 tối, THAY các số cũ của Flower ở trên) hoa nở không đứng hình trận · bỏ hồi 69 máu · hoa rơi chỗ ngẫu nhiên, 3s / lần (`FW_CD`). Đo vs Pop Cat 1017 / 25s.
- (15/12, Claude thấy lúc dò seed Jotaro vs Flower) Jotaro dừng thời gian mà hoa vẫn trôi + nở + hồi máu Flower Cat giữa chiêu cuối (có trận sống tiếp >10s) → `_fwFrozen()` (js/flowery.js): hoa + Flowery đứng im khi `jtStop.t >= 3`.
- (anh 15/12) TRA KIẾM: lướt qua xong, vừa nói "omae…" vừa tra kiếm từ từ vào vỏ, chỉ kiếm chuyển động, "cạch" đúng lúc dứt câu (nhịp 16→67), chém ở nhịp 76. Hàm `_jySheathDraw` / `_jyShGlint`, tiếng `jy_sheath`.
- (anh 15/12) VÀO NGƯỠNG TỬ (địch ≤150 máu): bật nhạc Zoro "King of Hell" (`jy_koh` = đoạn anh chọn: youtube msMwjUbQwgI 1:29–1:40) + biểu tượng katana rơi xuống treo trên đầu địch (`_jyMarkTick` / `_jyMarkDraw`). Giữ 0.5s (`MARK_T: 30`) cho kịp thấy rồi mới lướt; trong 0.5s đó Joninn không đâm thường. Địch hồi máu / Joninn chết → tắt. Thắng Pop Cat 4/10 (không giữ 0.5s: 5/10, chỉ khác seed 3). Anh cho phép ngoại lệ luật "trên đầu chỉ có thanh máu".

## Còn lại
1. Gigachad: anh chốt có hạ dame nện để thua Huh Cat không (15/12 Gigachad vẫn thắng Huh 2/2). (15/12 đã đổi nhạc hoá Titan = XL-TT 20s đầu, to 3s rồi nhỏ; cú nện AOE theo cỡ nắm tay.)
