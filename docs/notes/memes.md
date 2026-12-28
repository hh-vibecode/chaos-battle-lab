# Ghi chú chi tiết từng MEME / sân đấu / Friend Raid (tách từ CLAUDE.md 16/11/2026)

Đọc khi làm việc với đúng meme đó. Nguyên văn từ CLAUDE.md, không tóm.

## Nhật ký gần đây (cho phiên sau nắm) — Ver 394, 27/10/2026
- 🦫 **Scream Marmot - The Last Saiyan** (`saiyanmarmot`; đổi tên 31/10, trước là Saiyan Marmot): code khối `MM_*` / `_mm*` trong js/game.js. Tiếng ầm lúc quăng (`cine_impact` 2.9s) cắt còn 0.8s (anh 17/11: bị vang).
  Thường: chạm là xô 45 + đẩy văng; đi đủ 2s → đứng gồng 1.5s (`marmot_scream`); lần 3 hét 3s = 4 nhịp to dần, nhịp cuối ngắn nhất, lấy hơi ngắn giữa nhịp (`marmot_scream_ssj`, anh dặn 31/10) → biến hình kêu `marmot_ssj` → Super Saiyan vĩnh viễn (hào quang vàng + tia điện vẽ code).
  SSJ: chạm → khựng 0.5s → bắn địch thẳng vào tường (34px/tick) → ghim 1s, 160 dame → tường vỡ (`mmWall`, mép mẻ giữ tới hết trận), địch rời đi thì vụn rơi (`mmFx` 'chunk', 2s sau biến mất).
  Lỗ cũ trùm ±0.8×size quanh điểm đập → địch bay ra ngoài sàn → `_susEject` (thua thẳng). Quân triệu hồi bị xử y hệt (ra ngoài thì `_forceKill`).
  Nạn nhân đang bị giữ/bay/ghim mang cờ `_mmHeld` (return sớm trong `_updateCore`, vị trí do `_mmWorldTick` cầm). Miễn bay: loooongcat, evillarry, chonkydog, berserk <30% (ăn 160 tại chỗ).
  Ảnh (anh gửi, đã đủ): dạng thường `MM_IDLE / MM_OPEN1 / MM_OPEN2 / MM_SCREAM / MM_PUSH` (Ver 402); Super Saiyan tóc vàng `MM_SSJ_IDLE / MM_SSJ_PUSH` (Ver 406,
  tách nền xanh, cao 420, chân chạm đáy, mặt quay TRÁI; vẽ to thêm 15% vì tóc chiếm phần trên → thân bằng cỡ dạng thường). `MM_SSJ_SCREAM` không dùng.
  Ảnh mới quay mặt PHẢI thì bỏ `saiyanmarmot` khỏi 2 danh sách quay-mặt-trái (facingDefault + `_selSideRender`).
- ⚔️ **Catvader — vùng Force** (Ver 395): `_cvForce*`, `CV_FORCE_*`, `CV_SYS`. 5s/lượt, có đạn địch trong vùng → mở vùng 1s (Ver 481, trước 0.75s), rộng đúng 1/4 diện tích sân (`_cvR`),
  Catvader ĐỨNG YÊN; không gian trong vùng bị bóp méo (`_cvWarp`: vành khuyên vẽ lại canvas phóng/thu theo sóng) + gợn Matrix quanh từng viên (`_cvMatrixRipple`);
  MỌI đạn địch trong vùng ĐỨNG YÊN (anh dặn 3/11, trước chậm còn 5%), đổi sang phe Catvader; hết 1s đẩy hết về phía địch (nhanh hơn 35%, đúng dame gốc), rồi đi lại bình thường.
  Anh mô tả "giống Zilean" chỉ để hiểu ý vùng làm chậm — KHÔNG thêm khiên/tăng tốc như skill Zilean.
  Bắt mọi hệ đạn: `projectiles` giữ nguyên hình gốc; búa Stalin dùng chế độ `_slHammerRefl` sẵn có; hệ riêng trong `CV_SYS` (chảo, táo, hoa, mũi tên Loading,
  batarang, dao boomerang, cầu code Hecker, chữ Duolingo, đờm/mầm Cough Cat, lọ độc Sus Dog) → cuối khung `_cvForceSnapFrame` CHỤP hình vật thể trên canvas
  (tách nền = màu trung bình viền mảng), gỡ khỏi hệ cũ, thay bằng đạn Catvader `isCvSnap` mang đúng hình đó. Thêm hệ đạn mới → thêm 1 dòng vào `CV_SYS`.
  Không bắt: quả đất Gary, liềm Stalin (vật nảy cả trận, gỡ là hỏng skill), tia laze tức thời (Gundam, Duolingo, King Cheems...).
- 🥷 **Ninja Cat**: Sharingan không bao giờ đâm vào mặt nữa — lưng địch sát tường thì NHỊN (`_njWait`, giữ lượt), địch có chỗ sau lưng là cast ngay; đã tan khói mà địch lùi sát tường thì ẩn chờ thêm ≤1.5s rồi hiện lại, trả lượt.
  Lúc đâm khoá hướng nhìn địch (`_njFaceBy` / `_njFaceL` ở chỗ tính `shouldFaceLeft`) để nó không quay lại nhìn Ninja.
- 🧪 Máy Windows của anh không có node/python: chạy thử trận + phát hành bằng skill `chay-thu` / `phat-hanh` (công cụ `tools/x/`). Cổng 9333 thường bị trình duyệt của PHIÊN KHÁC chiếm → dùng 9455.
- 💾 PC (9/11/2026): ổ C GẦN ĐẦY → mọi thứ để Ổ D. Dữ liệu thật của `0.van-phong-ao` ở `D:\0.van-phong-ao`; trên Desktop là LỐI TẮT (junction) trỏ sang D
  (anh chạy `D:\tools\hoan-tat-chuyen-o-D.cmd` sau khi đóng VS Code — chép nốt, xoá bản ổ C, tạo lối tắt) → mở VS Code / lịch sử chat Claude theo đường dẫn Desktop như cũ.
  Công cụ cài thêm ở `D:\tools\` (codex-cli, codex-home, yt-dlp + deno). File lớn (video, ảnh nháp) KHÔNG để ổ C.

## 🪨 Sân đấu mới (30/10/2026) — sân đá tím lơ lửng kiểu TFT + nền trời vũ trụ
- Nền ngoài sân: `_skyDraw` (trời tím than + tinh vân bake sẵn; sao lấp lánh + sao băng tính theo `tick`). Sân: `_floorBuild/_floorDraw` (mặt sân + gờ + khối đá đảo bay + pha lê góc), viền nạm: `_buildArenaEdge` (vạch line + hạt đá quý).
- ⚠️ **KHÔNG BAO GIỜ tô 1 màu phẳng `PAPER_BG` để "xoá"/"khoét" sàn** (sàn có hoạ tiết → lộ mảng). Dùng:
  - `_bgRepaint(pathFn)` = vẽ lại NỀN SẠCH (trời + mặt sân) vào vùng — xoá dấu vết trên sàn (vd Shinra Tensei).
  - `_skyRepaint(pathFn)` / `_skyFillClipped()` = khoét XUYÊN sàn/tường, lộ vũ trụ bên dưới (Hollow Purple, tường thủng).
  - `_floorShatter(x,y,R,{n,hold,crack,ripple})` = mặt sân NỨT thành mảnh Voronoi (d3-delaunay, `js/vendor/d3-delaunay`) → rơi xuống vũ trụ → tự liền sau `hold` tick. Chỉ là hình. Chưa gắn skill nào — chỉ gắn khi anh chọn. ⚠️ Gigachad KHÔNG làm vỡ sàn (chỉ hiệu ứng đấm nứt kiểu Râu Trắng của Boxing Cat — anh dặn 30/10).
- 🟪 Mặt sân = Ô ĐÁ RẤT MỜ (lưới 60px trong `_paintFloorTop`). 30/10 đã thử cỏ tím (Ver 436–438) → anh bỏ: "rối mắt, canvas đã rối sẵn rồi" — mặt sân phải TĨNH, ÍT CHI TIẾT.
  Sau này có thể thêm SKIN sân (anh định, chưa làm) — vẫn giữ nguyên tắc nền mờ, không lấn meme/VFX.
- 🗿 Gigachad trong game: ảnh ĐẤM THẲNG (`GC_PUNCH`) CHỈ dùng ở dạng KHỔNG LỒ; dạng thường đấm bằng avatar. Ảnh đấm móc anh chê sai → đã xoá (30/10), đừng thêm lại.
- 🗿 Gigachad KHỔNG LỒ (30/10): KHÔNG bó thân trong sân (tường trái/phải/trên chỉ chặn theo cỡ lúc vừa hoá to, tường dưới chặn theo mép ảnh → chân luôn đứng trên sân);
  máy quay lùi ra ôm trọn người + cả sân (`_gcCamBox`); thân đè lên đoạn viền nào thì đoạn đó vỡ tới hết trận, viền trên thủng rồi thì chữ tiêu đề vỡ (`_gcBreakTick`).
  VFX cú đấm của Gigachad chỉ to ~2× nắm đấm (`GC_FIST_R`), đặt đúng nắm đấm trong ảnh; bậc thấp chỉ quả cầu tròn, không tối cả sân. Anh nói nếu cách này không ổn sẽ khoá size tối đa.
- 😿 Depressed Cat — Shinra Tensei (31/10): sóng quét tới đâu SÀN TAN tới đó (`_skyRepaint`, không còn hố đất), tảng vỡ rơi xuống vũ trụ; hết cảnh nó lơ lửng 1s
- 🌑 Depressed Cat — Chibaku Tensei (anh 09/12, LÀM LẠI 10/12 theo mẫu YouTube rKPZFRAOfIo, `js/chibaku.js`): đủ 5 stack → 50% Shinra / 50% Chibaku (chỉ khi còn ĐÚNG 1 địch; ép khi quay `window.DP_FIN='cb'|'ps'`). ~4,55s (bảng `CB_T`): ① cắt 0,5s màn tối, cặp mắt Rinnegan mở ra — vẽ theo FORM MẪU anh gửi 10/12 (anime cel phẳng: hạnh nhân xếch, vòng đen dày, dải bóng mí trên — `CB_EYE`), CUTSCENE phủ kín màn, KHÔNG thanh máu / chữ / thứ gì của trận (anh 10/12) · ② Depressed Cat bay lên LƠ LỬNG góc trên, toả 1 lần aura → vành sáng quét vỡ TAN HẾT đảo sàn (mảng Voronoi bay ra, lật lộ mặt dưới ĐẤT ĐÁ), mây mưa tan sạch, địch bị chấn NẰM NGANG (`_cbLay`, khống chế cứng) · ③ SAU ĐÓ chữ mực + giọng hô, lõi đen hút địch vào · ④ từng mảng sàn bị kéo lên lấp vào khối cầu ĐÁ RẤT TO (bán kính 0,33 bề ngang sân, khung Blender `tools/blender/cb_sphere.py` → `CB_BUILD/CB_LOOP.webp`, ghép tấm bằng `tools/blender/rgba_sheet.py`) · ⑤ ép → chết; khối cầu treo tới hết trận với vành bụi + đá vụn rơi. Chỗ sàn mất vẽ lại TRỜI + lớp tối như ngoài sân (không sáng), tiêu đề + CTA vẽ lại trên. Chữ "Chibaku Tensei" GIỐNG Shinra: to, ở phần dưới khung, lúc chữ hiện cả khung tối thêm, tiêu đề + CTA chìm theo (không bị đè). Máy quay đứng toàn sân suốt chiêu + lúc kết trận. Soát: `out/review/chibaku/`.
  (`psAfter`) rồi cổng KAMUI (`_njKamuiAt`) xoáy nó đi mất (`_dpSuck` → `_dpGone`).
- 🦟 Mosquito Violin (1/11): VFX bám NHẠC THẬT. Đọc phổ qua `_musicLv` / `_musicK` (dùng `f._pianoBuf` đã lấy sẵn, đừng gọi analyser lần 2; bản dựng video tính phổ từ file nhạc nên vẫn đúng).
  Muỗi: `_mvDrawString` (dây rung, gảy theo nhịp, là ống máu, giọt máu trôi theo dây), `_mvDrawBow` (vệt vĩ), mvFx 'big' (nhịp mạnh: không gian gợn + tách màu). Guitar: VFX sét/phổ/hào quang lửa (Ver 457) anh chê đau mắt → đã gỡ, sóng về như cũ, 15 dame (Ver 462).
- 🎸 Guitar Cat tư thế (Ver 464, anh chốt): 1 LOOP CỐ ĐỊNH 11 ảnh `EG_LOOP` (4 ảnh cũ đan xen 7 ảnh mới), mỗi nốt sang 1 ảnh, nhịp phải ĐỀU. Đã thử chọn ngẫu nhiên / theo cao trào / chèn giữa loop → anh bỏ hết. Ảnh mới ở assets/img/electricguitarcat: nền navy nên tách bằng độ dư xanh B−R, không dùng gkey; cả 11 ảnh (kể cả 4 ảnh cũ dựng lại thành EG_O1–4) cùng ô vuông 980px, cùng chiều dài cây đàn (đầu cần → mép xa thân đàn), cùng mức chân: anh đòi size các tư thế ngang nhau.
- 🍞 Bread Cat (Ver 487, anh dặn 3/11): xoay đủ 5s THẬT (`BC_SPIN_T=300`, game chạy 60 tick/s — trước 216 tick = 3.6s), chỉ đánh gãy được trong 5s đó; rồi `BC_RIFT_T` ≈4.4s XÉ SÂN: sét → sân nứt 5 tảng lớn (chụp mặt sân, Voronoi d3) → vỡ ~6 mảnh/tảng → mảnh + meme địch + đồ vật trên sân (vỏ chuối…) bị cuốn vào tâm xoáy → co 1 điểm → Big Bang trắng xoá NGAY toàn khung. Vòng xoáy vẽ bằng code (KHÔNG twist — của Kamui). Mèo đi lang thang ngẫu nhiên, không đi thẳng tới lát bánh.
- 🎵 Nhạc nền Catvader (`flyingcat_theme`, Ver 487): anh sợ bản quyền → trong game volume 0.35, video còn −7dB (`BG_LEVEL`) + tự nén theo tiếng đánh nhau (`BG_DUCK`, mix-plan.py). Hạ nhỏ KHÔNG chắc tránh được Content ID — chắc nhất là thay nhạc tự viết.
- 🎧 Azel (31/10): đạn nâng cấp kiểu "dope" — dải đuôi neon (`_azRibbon`), tách màu RGB, thanh equalizer, sét lách tách, WUB/bass drop BÓP MÉO không gian (`_azWarp`).
- ⚔️ Azel (28/12, anh: "bắn ra các đòn attack kiểu nhát chém lớn để sau thành ref của mấy game bullet hell") THAY HẾT đạn cũ (lưỡi sóng nhỏ, con số bay, WUB): mỗi nhịp = 1 đội hình chém (`_azAttack` js/game/16-azel.js): 1 lưỡi khổng lồ → X → quạt 3 → xoáy 4 cánh → đếm mấy ngón quạt mấy lưỡi → vạch báo rồi chém ngang cả sân (`_azCatNgang`, khung hình trượt lệch 2 nửa `_azLech`); bass = hoa 10 lưỡi. Lưỡi = shader `AZ_LUOI_FS` dựng sẵn 6 khung × 2 màu, nằm DƯỚI chân meme để không che mặt / thanh máu. Dame ở `AZ_D`, 1 đội hình trúng mỗi con 1 lần. Dame (anh: "các đòn giống nhau xài chung dame", vì mỗi đội hình 1 số nhìn như nhảy loạn): mọi lưỡi chém bay 20, nhát ngang cả sân 30 (`AZ_D`). Chém ngang sân từ giây 14.5 của bài (`AZ_CAT_TU`). Đo: thắng 9/9 (Huh Cat còn 100 · Doge còn 100–285, đều lật kèo · Boxing Cat còn 330–595) · Popcat bất tử 1660 / 25s.
  Anh: "giờ chỉ quay video, không dùng game trực tiếp → không sợ nặng, nâng cấp VFX thoải mái".
- ⚠️ Hiệu ứng động của nền/sân KHÔNG dùng `Math.random` (băm theo `tick`/toạ độ — `_skH`) → không xáo chuỗi random có seed của trận (quay video phải khớp lúc chạy thử).

## 🐝 Violin Bumblebee (`violinbee`, 4/11/2026; lúc đầu tên Violin Bee) — khối `VB_*` / `_vb*` trong js/game.js (cạnh `_stopPiano`)
- Tên hiển thị (anh dặn 4/11): 2 meme violin để chữ Violin ĐỨNG ĐẦU — **Violin Bumblebee** + **Violin Mosquito** (trước là Mosquito Violin; key `mosquitoviolin` giữ nguyên). Roster đã lưu tên cũ tự đổi (dòng `roster.forEach` cạnh Saiyan Marmot).
- Meme NHẠC, chạy chung engine `_playPianoSong` (FFT bắt nhịp). Không đánh thường. 2 pha (`f._vbPhase`): khởi động `vb_warmup` (~10s, anh gửi) →
  mỗi nốt `_vbBeat` → `_vbStaff` (AURA KHUÔNG NHẠC: 5 dòng kẻ vàng rực uốn lượn + nốt nhạc to rõ, toả ra mọi hướng theo góc vàng, bay XUYÊN hết canvas
  rồi mờ — vẽ `_vbDrawStaff`; CHỈ lúc khởi động để gọi ong, anh dặn — Bumblebee dùng VFX cũ: vòng sóng âm + nốt quanh cây đàn mỗi nhịp, `ring`) + `_vbCall` (1 ong con BAY TỪ NGOÀI KHUNG HÌNH vào, `st:'arrive'`, xuất phát cách ô `VB_IN_FROM`).
  ⚠️ Anh chê bản đầu "mỗi tia sáng": VFX nhạc phải RÕ HẲN khuông nhạc + nốt nhạc, vàng phát sáng đậm như ảnh mẫu (khuông nhạc lửa vàng); ong không được hiện ra tại chỗ.
  `VB_N=22` ô chia đều chu vi (`_vbSlot`), điền xen kẽ `(k*7)%22` (anh muốn 20–25 con dàn đều). Khởi động phát nhanh `rate:10.05/9` cho trọn 9s (anh dặn; đo: 0.5s → 9.5s).
  → `vb_bumblebee` (Flight of the Bumblebee, Katica Illényi — anh gửi): vòng sáng ra hiệu + `vb_rush`, mỗi nhịp thả 1 con chờ lâu nhất (ùa vào từ mọi phía),
  ong tốc 1.5 (anh hạ 4/11 từ 2; meme thường 5; tốc là TỔNG quãng bay/tick kể cả giật ngang + tách đàn), phải CHẠM thân mới CHÍCH THEO NHỊP (`_vbBeat`), chích xong khựng 0.3s (`VB_HOLD_T`=18 tick; anh đổi từ 0.5s). Hết bài → khởi động lại, gọi ong bù ô trống (vòng 'ended' trong `_playPianoSong`).
- ⚠️ Ong con `vbBees` = ĐÒN TẤN CÔNG, KHÔNG phải quân triệu hồi có máu (ANH CHỐT 4/11; bản 504–505 em từng cho 30 máu → sai): không máu, không bị nhắm /
  đánh trúng, bay xuyên mọi thứ → KHÔNG đưa vào `_hpSummonArrays` / `get enemy()`. Khởi động lại chỉ gọi bù khi chưa đủ 22. Chủ chết → cả đàn tan.
  Ong = ĐẠN (anh chốt 4/11): Samurai Cheems chém bật (`_smCanParry` lúc chích → `st:'back'` lao về chích Violin Bee, dame tính cho Cheems),
  Catvader bắt (1 dòng `vbBees` trong `CV_SYS`), The Void hút + nuốt (`_vbSuck` gọi trong khối nuốt đạn của hố đen). Mất con nào thì lần khởi động sau gọi bù.
  (Lúc làm đã đổi 9 chỗ liệt kê cứng 9 loại triệu hồi sang `_hpSummonArrays()` — giữ.)
- Dame chích = 15 (anh tăng 10/11, trước 10) · khởi động CÒN 6s: vào trận 1s là kéo, file cắt `vb_warmup6.mp3` (6.45s, ×1.075) → xong ở giây 7 (anh dặn 10/11), chỉ chích đúng nhịp, mỗi con ≥1s/phát (`VB_STING_CD`). Em tự đặt: Violin Bee 1000 máu tốc 4.5. Size 37.8 (anh giảm 10% từ 42, 4/11); ong con = size ong chúa × 0.3 nên nhỏ theo.
- Ảnh: `assets/img/violinbee/VB_1..6` (6 khung kéo đàn, lật theo nhịp; avatar = khung 1 theo lời anh), `VB_BEE1..4` bay + `VB_BEE5` chích (quay mặt PHẢI).
  Anh muốn ong con "giống ong nhất có thể", sợ lật sprite trông giả → KHÔNG lật 4 khung bay nữa: 1 ảnh thân (`VB_BEE_BASE`) + `_vbSplit` tách CÁNH ra
  (màng cánh bán trong suốt → đóng hình lấp gân → giữ mảng lớn nhất) rồi vỗ bằng code: cánh rõ đổi pha mỗi khung + 2 bóng cánh mờ = vệt nhoè.
  Thêm rung thân tần số cao, bay giật đổi hướng (`dartT`), chúi đầu theo đà, bóng dưới sàn.
  Cả 2 bộ đã căn CÙNG KHỔ + tâm thân trùng nhau (tâm = điểm trung bình pixel đặc) → lật khung không giật; ong vẽ ở `_vbDraw` (tâm 0.52/0.59).
- Tiếng: `vb_buzz` (ong hiện), `vb_rush` (ra hiệu), `vb_swarm` (vo ve LẶP khi có ong đang đánh, to theo số con), `vb_sting` — cắt từ myinstants trong trình duyệt ra WAV.
  SND_LUFS của 6 tiếng là ƯỚC LƯỢNG từ RMS (Windows không chạy được tim-sound) → lên Mac đo lại bằng `tools/sfx-find.py measure`.
- ⚠️ Bản thu Katica Illényi có bản quyền biểu diễn → video YouTube có thể dính Content ID (bản nhạc gốc Rimsky-Korsakov thì đã hết bản quyền).

## 👁️ Friend Raid (5/11/2026, event Friend) — `js/raid-friend.js` (khối `RF` / `_rf*`), nạp bằng thẻ script trong index.html
- Menu chính → thẻ "Friend Raid" → mượn picker 2vs2 chọn 4 meme → khung DỌC 9:16 của 2vs2 (`duoCtx` gắn cờ `.raid`, `_rfOn()`); Friend = Fighter slot 4 team 1,
  `type='frraid'`, do `_rfWorldTick` điều khiển hết (game.js chỉ có các móc `if(_rfOn())…` / `frraid` / `_rfEaten`). Meme raid 2000 máu (em đặt, giống 2vs2).
- Bối cảnh (anh chốt): nền nửa trên trời đỏ + TRĂNG MÁU, nửa dưới thung lũng khói lửa + vực sâu (`_rfSky`); sân = TẢNG ĐÁ XÁM TRÒN lơ lửng (`_rfFloor`),
  tường tròn (`_rfCircleWall`). Friend phase 1 BÁM GÓC trên-phải (`_rfPerch`). Camera đứng yên (nhánh `_rfOn()` trong `_camUpdate`).
- Phase 1 (anh thiết kế): Friend bất tử; 2 tay bóng tối 2000 máu (`rfHands`, nằm trong `_hpSummonArrays`): tích lực 2s (vòng cảnh báo bám con mồi, 0.6s cuối khoá)
  → nện 200 dame vùng cỡ nắm tay; nện 2 lần → nằm sàn 5s, CHỈ lúc nằm mới đánh được (`_untarget` lúc bay — get enemy/_findClosestEnemy/_summonFoes bỏ qua).
  Tay + cánh tay vẽ bằng đúng bộ tay Scared Hamster (`_hmArmSprite` + `HAND_*`, hàm `_rfArm`).
- Phase 2: gầm (`fr_titan_roar`) → ra giữa sân → 10 tay sau lưng đâm lên trời; 5000 máu. Skill 1 mỗi 3s: 3 vùng cảnh báo 2s → tay từ trời nện 100.
  Skill 2 (em đặt: lần đầu sau 7s, rồi mỗi 10s): há mồm hút chậm 1.5s → meme sát miệng bị nuốt (`_rfEaten`), nhai 5s × 50 dame/s rồi nhổ ra.
- Chiêu giết ngay / khống chế lên Friend + tay → đổi thành dame 10% máu tối đa (anh dặn: "đổi thẳng ra dame trực tiếp"): `_forceKill` chặn sẵn,
  còn mọi đường khác (gán hp=0/dead, `_mwErased`, `_tfSwallowed`, `_mmHeld`, `_bcGone`…) do `_rfGuard` mỗi tick phát hiện qua máu "thật" `_rfHp` rồi hoàn lại. Phase 1 Friend bất tử → chỉ hoàn lại.
- HUD (anh: kiểu rogue-lite / Deltarune): thanh boss trên cùng (phase 1 hiện 2 thanh tay, phase 2 1 thanh), 4 ô đồng đội dưới đáy, thanh máu có vệt trắng tụt trễ (`_rfHud`).
- Tiếng: phase 1 `rf_world_revolving` (The World Revolving — Deltarune, myinstants bản full 101s, CÓ BẢN QUYỀN Toby Fox → video dễ dính Content ID), phase 2 `fr_song`.
  Trong raid tiếng meme khác ×0.45, nhạc theme meme khác tắt (`_rfSndVol` trong playSample; meme nhạc vẫn bắt nhịp nhưng câm — `_playPianoSong`).
- Ảnh CHỜ ANH (prompt ở Desktop `FriendRaid_anh_can_ve/PROMPT.txt`): `assets/img/friend/RF_MOUTH.png` (há mồm to: hút + gầm), `RF_CHEW1/2.png` (nhai). Chưa có thì dùng tạm khung cười.

## 🌈 Nyan Cat làm lại (15/11/2026) — `NY_*`, khối rainbowTrails trong js/game.js
- Dải cầu vồng ĐANG KÉO chạm địch: 150 (dải tan). Dải ĐÃ NỐI = vật cản THẠCH co giãn: địch chạm bị nảy bật ngược theo quán tính (phản xạ vận tốc, tối thiểu 1.2× tốc chạy), mất 50; lần chạm thứ 3 dải đứt (mất 100, tiếng se_glass, mảnh cầu vồng văng).
  Dải lún + rung nảy lại chỗ bị đè (`_drawPixelRainbow(path,alpha,J)`). Tiếng nảy `ny_boing`. Không còn +3% tốc khi chạm tường. Long Cat chạm dải thì không bị nảy.

## 🥊 Boxing Cat làm lại hình + VFX (15/11/2026) — khối `BX_*` / `_bx*` trong js/game.js
- Giữ cơ chế tích dame cũ. VFX cũ (quả cầu chấn động + nứt kính Râu Trắng, `_bxFxAt`) nay CHỈ của Gigachad; Boxing Cat dùng `_bxAuraDraw` (hào quang shader cam → đỏ → thêm lửa đen),
- 🌍 (anh 25/12, duyệt) Cú 500–999 dame = GURA GURA kiểu Râu Trắng (`js/boxing-gura.js`, `BQ` / `_bq*`, shader `GURA`): quả cầu trong bọc nắm đấm → không khí nứt như kính kín màn, sân nghiêng theo hướng đấm → 0.33s sau sóng quét ra, tới đâu CẠNH SÂN vỡ tới đó (đủ 4 cạnh, vỡ tới hết trận). Chỉ hình + tiếng, chạy trong `_bqIm` nên KHÔNG rút số ngẫu nhiên của trận (seed cũ giữ nguyên). Máy không có WebGL2 → về bản cũ `_bxFxAt`.
  vòng cảnh báo đập nhịp tim + tàn lửa + mốc ≥250 chữ ゴゴゴ & viền màn đỏ; cú đấm `_bxPunchFx` (vệt nắm đấm, `BX_IMPACT` ảnh GPT nền đen cộng sáng, vạch tốc độ mảnh, ≥180 sóng bóp méo `_bxShockPost`, ≥250 khung đảo màu 2 khung).
  Bản đầu VFX đấm to che kín sân → đã thu nhỏ (anh không thích đau mắt).
- Anh thêm: mỗi lượt tích có 2 lần NÉ (`_bxBlink`: dịch chuyển tới điểm xa địch nhất, lưới 7×7) → hết 2 lần né thì chuông `bx_bell` (ting ting ting) → lần 3 địch vào tầm mới ăn đấm. Dame tích đủ KẾT LIỄU con trong tầm (dame ≥ máu còn) → bỏ qua né, đấm luôn.
  Tiếng đấm nặng dần theo dame (se_punch_high → se_punch_heavy → se_super_hit+se_impact_stop → cine_strongpunch+se_super_hit+se_big_explode), KHÔNG dùng bx_whitebeard nữa.
  Mốc ≥500 (`_bxTierB`=4, anh dặn 15/11): ĐẤM CHẤN ĐỘNG — loé trắng, 3 vòng sóng âm lan cả sân (`bxQuake`), sóng chạm đoạn rào nào thì vỡ đoạn đó (`_gcEdgeBreak`, vỡ tới hết trận), sàn quanh điểm đấm nứt vỡ (`_floorShatter`), lúc đang tích ≥500 sàn rung nhẹ + ゴゴゴ to hơn.
  Dame (anh đổi 15/11): khởi điểm 50, mỗi nhịp ~0.42s +INC; INC = 10 + 5 × (số lần 3s trận đã trôi qua — anh hạ từ 4s) — bỏ kiểu +5 sau mỗi cú đấm.
  Nhạc `bx_nostalgia` (liljan2k1 "nostalgia.mp3", tải SoundCloud — CÓ bản quyền, video dễ dính Content ID) chạy liền từ lần đấm gió đầu tới khi chết / hết trận. Bị choáng → ảnh động đứng hình.
- Khung hình: 25 khung `BX_V_01..25` (bỏ 9 khung AI tách mất tay vung nhoè — LUÔN soi từng khung cạnh khung video gốc, đừng chỉ soi bảng nhỏ) tách từ video TikTok anh gửi bằng `tools/vid2sprite.py --warm-gray` (tay vung khuất bóng bị xám → nhuộm lại màu lông, không còn trông như khuyết) (skill `video-sang-sprite`): khung 1 = dáng đứng (cũng là avatar), 2–25 = tràng đấm 15 khung/giây; `_byH=1.08` giữ thân cỡ cũ.
- ⚠️ iCloud trên Mac: Desktop đồng bộ iCloud + "Optimize Mac Storage" → iCloud DỌN file của repo (cả .git) thành file rỗng tải-khi-cần → trang game mở treo, git/release treo.
  Kiểm: `find . -type f -flags +dataless | wc -l`; tải lại: `brctl download <file>` từng file. Đã khuyên anh tắt Optimize Mac Storage / chuyển repo ra khỏi Desktop.

### 🥊🔴 MIỄN KHỐNG CHẾ sau cú ≥500 (anh 27/12) · `js/boxing-mien.js` (`BM` / `_bm*`)
- Tung trúng 1 cú ≥500 (kể cả DEATH PUNCH / SMASH / đấm quân triệu hồi) → `f._bxImm`: miễn mọi khống chế + làm chậm tới hết trận, kể cả The World, Pause / Mute / tua ngược của Larry. Có chiêu định khống chế → mắt đỏ rực 0,8s (đo mắt từng khung `BM_MAT`), vẽ nổi trên lớp xám The World.
- Cách chặn: mỗi trường khống chế trên người Boxing là 1 cửa chặn (setter). Khống chế MỚI → thêm tên trường vào `BM_SO` / `BM_VAT`; chiêu tự kéo vị trí địch → hỏi `_bmChan(e)` (hoặc `_ccChan(e)`) lúc bắt đầu tóm.
- Claude tự chọn (anh chưa nói): chiêu tóm không giữ được nhưng VẪN ăn dame · đẩy lùi thường vẫn có · đấm trúng Jotaro lúc thời gian dừng → phá The World · né khỏi tầm Stand thì The World / ORA ORA hụt · chiêu XOÁ SỔ (Evil Larry hiến tế, Chibaku, Bread Paradox…) KHÔNG miễn · ĐỌ TAY giữ nguyên.

### 🥊💥 SMASH ≥1500 — LÀM LẠI 24/12 (chiều) · `js/boxingcat-smash.js` (`BXG*` máy dựng hình, `BXS*` / `_bxs*` cảnh)
- Bản 1 (sáng 24/12, 4 tư thế GPT vẽ) anh chê "vừa lệch form vừa k đẹp": GPT biến mèo thành thân người. Bản 2 dùng nguyên avatar để đấm → anh chê "sao lại xài tư thế nguyên bản để đấm".
- ✅ **CHỐT (24/12 chiều)**: 2 DÁNG RIÊNG vẽ từ ảnh gốc, vẫn là THÂN MÈO thật: `BX_S_LAY` (thu tay lấy đà, nhìn máy) → `BX_S_DAM` (đấm thẳng, xoay vai, dồn chân trước). Toạ độ mắt / nắm đấm: `BXS_G.L` / `BXS_G.P`.
  - Nắm đấm phải LAO TỚI và CẮM vào mặt (thấy đường đi), địch gập quanh nắm đấm rồi văng CẢ NGƯỜI theo quán tính (`BXS_FS.BAY`: lộn vòng đều, nhoè chuyển động). ⛔ Không biến địch thành sợi chỉ / dải uốn éo.
  - Vệt bay = 1 vệt THẲNG kiểu bên Mặt Trăng (anh: "vệt ấy đẹp"): `BXS_FS.GIO`, lõi trắng + vòng sốc trên nền đêm; nền trắng thì đuôi sao chổi đỏ.
  - ⛔ ≥1500 KHÔNG VỠ SÂN (cả 2 bản, kết liễu hay không): không nứt, không sập, không phá viền. 1000–1499 vẫn vỡ như cũ.
- 1000–1499 vẫn là khung ghép cũ. ≥1500 có **2 BẢN** (anh: "pick 1 cái uno mà học" + "làm 1 phiên bản m tự nghĩ"), cùng mốc giờ `BXD` (phách You Say Run, 514ms) → trận, seed, độ dài không đổi:
  - **Bản B "TO THE MOON"** (Claude tự nghĩ): mèo thu tay lấy đà → nắm đấm lao vào ĐẤM THẲNG vào mặt địch, địch bị hất lên → vụt khỏi Trái Đất, xuyên tầng mây → tới Mặt Trăng, "tink" 1 chấm bé xíu → IM ĐÚNG 1 PHÁCH (nhạc dừng thật) → Mặt Trăng lõm nguyên DẤU CHÂN MÈO. Về sân (còn nguyên): Mặt Trăng dấu chân treo góc trời cạnh tên tới hết trận (`bxTrang`).
  - **Bản A "KIỂU UNO"** (học hiệu ứng clip `unm-trang` trong Lab, không lấy hình người): nét mực + mắt đỏ kéo vệt, lao tới → hình thoi sáng, nắm đấm cắm vào mặt, bóng địch nứt lưới đỏ → địch văng chéo lên TRỜI, bay vào mắt bão → trời nổ trắng, mèo đứng tỉnh bơ.
- Chọn bản: `_bxDeathStart` → `bxDeath.ban` (cú kết liễu trận 1vs1 = A hoặc B theo seed, khoảng nửa nửa — anh "lưu cả 2 option cho đa dạng"; còn lại = A). Quay muốn ép: `--inject` 1 dòng `window._bxsEp='A'` / `'B'`.
- 📸 Soát nhanh không cần quay: `tools/x/match-shot.js <thư mục> --p <địch>:boxingcat --arena noel --at 3.6,4.1,…` + `--do "3:(…)"` ép cú đấm: đặt 2 con sát nhau, `Object.assign(f._bx,{st:'warm',t:0,inc:10,dmg:1560,w:1,dodge:2}); _bxPunch(f,u)` (ms trong cảnh = (giây − 3) × 1000). Khung đầu trắng = ảnh chưa kịp nạp do chạy dồn, không phải lỗi.
- Điểm chạm `_bxsEnemy`: đo trên chính ảnh địch, mỗi hàng lấy mảng thân LỚN NHẤT (bỏ gậy / kiếm / tay giơ), con có CỔ thì chỉ đo phần đầu; đầu bé thì phóng to (`to`). Đã soát bằng bảng 112 meme. Azel có điểm riêng + bỏ 2 bàn tay.
- Máy dựng `BXG`: WebGL2, ảnh HDR → quầng sáng 7 tầng → ống kính (tán sắc, nhoè, hạt phim), khung CỐ ĐỊNH cỡ; hết cảnh trả bộ nhớ card (`_bxgDon`). Máy không có WebGL2 / lỗi shader → `_bxsLui` (bản gọn), trận không dừng. Shader: đừng `pow(số âm, 2.)` (Windows ra NaN) → `sq()`.
- Mặt Trăng `BX_MOON.webp` nướng từ dữ liệu công khai NASA SVS "CGI Moon Kit". `bx_tap`, `bx_tink` Claude tự tổng hợp (không lấy ở đâu).
- 🧹🔇 Cú kết liễu: nắm đấm chạm mặt là nhạc riêng của đối thủ tắt phụt; dưới màn trắng `_bxsDonSan` xoá tia / hạt / chữ còn đứng hình của đối thủ + tắt chớp đỏ (không thì trắng tan ra lòi laser kẹt giữa sân). Bản B: ra vũ trụ là NGẮT hết (nhạc, đuôi nổ) rồi mới "tink" → "im" phải đo ra im thật, đừng tin mỗi hình.
- 👥 (24/12) Team Battle 3vs3: (cú 1000–1499) kết liễu chỉ sập cả sân khi đó là đối thủ CUỐI (`conNua`), con giữa chừng thì sàn thủng lỗ thôi; trận 3vs3 chờ cảnh chạy xong mới dừng (`_bxCanh`, js/game/64-vong-lap.js).
- 🛑 RAM: hiệu ứng méo khung có cỡ tính theo mức phóng máy (`_azWarp`…) + cảnh phóng nhanh = card đồ hoạ xin lại mảng lớn mỗi khung (~450 MB / khung, máy quay bị dừng). Cảnh mới phóng máy mạnh → tắt các hiệu ứng đó trong lúc phóng.
- 🔊 (anh 24/12) You Say Run 0.8 → 0.96 (+20%). Nhạc Azel hạ còn 60% khi đấu Boxing Cat (`AZ_VS_BX` js/game/16-azel.js; máy quay đọc `SND_MUSIC_BOOST.azel_beat`).

### 💀 DEATH PUNCH ≥1000 — LÀM LẠI 30/11 (Windows) · khối `BXD*` / `_bxd*` / `_bxDeath*` trong js/game.js · clip VFX Lab `lab-bxdeath`
- Anh chê bản Mac 29/11 "xấu vì dùng form sẵn" (khung chữ DEATH, nổ nấm Blender, ô sàn vẽ bằng code — trái luật skill hoat-hoa-vfx). Anh chỉ lấy ĐÚNG đoạn 4.0–5.5s mẫu Pinterest 409053578669939911.
- Cutscene ngay trên GÓC NHÌN SÂN 1vs1 (anh: "phù hợp với góc nhìn từ sân đấu"), máy đẩy sát 2 con: ① tâm ngắm nét cọ 0.46s (sân tối, Boxing Cat bóng trắng)
  ② 1 khung đen · ③ tranh 4 tông ~1.1s (chụp chính sân ép tông cam theo phân vị độ sáng, Boxing Cat bóng đen viền cam, địch toon phình cong, sao xanh, sét) · ④ 1 khung trắng vệt quệt
  ⑤ nhịp anh dạy: lặng 0.2s → chớp → sóng âm (vỡ rào) → sàn vỡ từ tâm ra. Anh: "nổ không cần nữa, chấn vỡ mọi thứ chỉ còn lại boxing cat" + "sàn là vật thể riêng lơ lửng trên canvas, mọi thứ của sàn phải biến mất" → 1vs1 kết liễu: `bxIsle` (chỉ còn nền + mảnh sân dưới chân).
- Bài học: bóng / toon phải dùng ĐÚNG phép biến đổi lúc vẽ thân (`_lastSprite.xf`) + khoá tư thế lúc chụp nền, không thì ra "bóng ma" lệch ảnh nền. Boxing Cat giữ khung 1 (tay duỗi) suốt cutscene.
- 🎵 Tích đủ 1000 → `bx_ysr` (You Say Run, All Might — anh: "sound nhạc nền, không cần nói") · cutscene → `bx_ysr_drop` từ 15.92s để nhịp dồn (16.46s) rơi đúng khung tranh 4 tông. Nhạc OST có bản quyền → dễ dính Content ID.
- 🧩 (30/11 chiều, anh: "đẹp, thay luôn đòn kết liễu cũ") Phần tâm ngắm → tranh 4 tông giờ là KHUNG GHÉP từ chính video mẫu (skill `ghep-canh`, `tools/x/ghep/bx-baocat.json`): cô gái → Boxing Cat vẽ sẵn, BAO CÁT → ô ĐỐI THỦ (game tô đối thủ thật: toon cam + viền mực + lệch màu, đoạn tối thì tối theo cảnh) + sao xanh ở điểm đấm. 36 ảnh `BX_DP_00..35` + `BX_DP.json`.
  Sau khung ghép: khung trắng → SÓNG ÂM toả nhanh + rung lắc, sân còn nguyên → KHỰNG → BÙM vỡ hết (anh 30/11). Mảng trống dưới đối thủ (chỗ chân đế bao cát cũ) còn hơi lộ — anh chấp nhận 70–80%.
- ✅ (30/11, Ver 810) All Might: giữ lực ≥800 khung 19 (BX_V_20) + mặt chìm bóng / mắt sáng / hơi nước / gió hút về nắm đấm / sàn bị ép · tiếng gồng + smash + đuôi nổ từ "Plus Ultra" đã tách giọng · mốc cảnh bám phách You Say Run (116.7 BPM, nhịp dồn 16.49s) · bx_boom nổ 2 lớp không chuẩn hoá · You Say Run phát tới hết bài khi DEATH PUNCH kết thúc trận → `docs/notes/viec-do-bx-allmight.md`.
- ⏭️ Anh 30/11: SẮP TỚI mọi meme đều có KHUNG CUTSCENE trước chiêu quan trọng — Boxing Cat là bản thử. Mỗi meme VFX riêng (không chép khung tranh 4 tông này cho meme khác).

## 🐱 Loooong Cat làm lại (`loooongcat`, 13/11/2026) — khối `LC_*` / `_lc*` trong js/game.js (cạnh `_findClosestEnemy`)
- 🦷 (anh 24/12) Dame cắn của đầu rắn 50 → **60** (`LC_BITE`). Trước khi đổi: 20 seed vs Chiyo-chichi, Chiyo thắng 15 nhưng không trận nào tụt tới 200 máu để ra thiên thạch.
- ☄️ (anh 24/12) Thiên thạch Chiyo-chichi đâm XUYÊN thân rắn (`_lcProjHit` trong `_cyImpact`): rơi từ trên trời nên thân nằm chắn không đỡ được. Mọi đòn khác vẫn bị thân chặn. Seed 7 sân noel: trước mất trắng 300 dame, sau sửa Chiyo thắng còn 1 máu.
- ⭐ (24/12) HÌNH MỚI — anh: "thành dạng 2d khi chui vào cổng để khi thành rắn trông n đỡ sợ", "phần thân chui ra từ cổng hơn là đuôi để trông vừa khít". THAY toàn bộ phần hình bên dưới (ảnh lông LC_TAIL / BODY / HEAD đã xoá), cơ chế giữ nguyên.
  Chui (1s, `_lcDiveDraw`): vạch quét LCD biến mèo thật → mèo hoạt hình phẳng `LC_FULL` (0–20 nhịp) → nhảy lên miệng lỗ (–35) → tuột chân xuống lỗ (–60), thanh máu đi theo mèo (`_lcDivePos`).
  Rắn (`_lcDraw`): đầu 2D `LC_HEAD2` xoay theo hướng bò (cắn thì phồng 1 nhịp) + thân = 1 nét liền trắng phẳng viền mực, vệt lông neo theo ĐẦU nên thân trông như trượt ra khỏi lỗ. KHÔNG đuôi. Khúc sau vẽ đè khúc trước, cắt khúc ngay trước vòng chữ U (cắt ở đỉnh cua là hở viền).
  Cổng (`_lcPad`): tâm lỗ = tâm cột đầu, lỗ to đúng bằng bề ngang thân, gốc thân chìm tối trong lỗ. Ảnh GPT theo avatar gốc. Meme biến dạng nhìn rợn → chuyển nét 2D phẳng, đừng cố ghép ảnh lông thật.
- Anh chốt (nhiều vòng trong ngày): vào trận là CON MÈO AVATAR đi bộ tới CỔNG LCD kiểu Nokia ở góc DƯỚI phía mình (`_lcPad`, `_lcPadsDraw`: nền #c7f0d8 + mực #43523d, khung + chấm mồi pixel nhấp nháy, tới gần sáng dần)
  → chui vào cổng 1s (`LC_DIVE_T`, ảnh đứng thu nhỏ trượt vào giữa màn + ô pixel hút vào) → trồi ra (`_lcInit`, tiếng 8-bit `lc_link`): ĐẦU ra trước, thân ra được 1 đoạn = con mèo trong ảnh (2×size) thì đuôi mới ra rồi CẮM ở cổng (đuôi ảo `st` âm = còn trong cổng, chỗ sát cổng mờ dần)
  → bò DỌC LÊN theo tường, hết cột quay đầu chữ U sang cột kế bên (góc trái lấp sang phải, góc phải ngược lại; cột cách nhau đúng bề dày thân, cột đầu/cuối + vòng U sát tường). KHÔNG đuổi địch (bản bò cong săn địch anh chê "loạn").
- (13/11 tối) KHÔNG đẩy địch xuyên qua thân: địch luôn bị giữ ở phía sân CÒN TRỐNG (bên kia cột đang bò, `_lcCols`/`_lcPC`), đầu húc thì đẩy tới trước / lách sang khoảng trống; hết chỗ đứng → NỔ TUNG (`_lcPop`). Tốc gốc 3 (anh: chậm hơn 40%).
- (15/11 tối, anh: "đẩy địch vào trong các kiểu, check lại rất kĩ") — 3 lỗi gốc đã sửa:
  ① vệt thân + cắn + dồn ép chạy trong đoạn code chỉ chạy khi CÓ MỤC TIÊU → địch chết / tàng hình là vệt ngừng ghi, thân nối CHÉO tới đầu. Giờ `_lcTick` + `_lcSqueeze` chạy ở tầng THẾ GIỚI mỗi nhịp sau `_bounceFighters` (và cả lúc đóng băng màn hình).
  ② địch tự đi vào thân chỉ bị đẩy ra 9px/nhịp → giờ đặt thẳng ra mép trống; làn trước đầu không cho lấn sang cột cũ; thêm lớp "cả thân là khối đặc" (đẩy ra vuông góc khúc thân, kể cả khúc quay chữ U), kẹt giữa các khúc → nổ.
  ③ Doge biến hình phình to trong lúc đóng băng màn → lấn vào thân. Kiểm tự động: đo mỗi nhịp khoảng cách địch ↔ thân (đấu Doge / Catvader / Sus Dog / Pop Cat / 2vs2) → 0 lần lấn.
- (15/11 tối) Đầu húc KHÔNG gây dame, KHÔNG hồi máu nữa (anh bỏ) — chỉ đẩy + tốc ×1.05; địch chết khi bị ép hết chỗ (nổ) / bò kín sân. Trước đó có cắn 60 + hồi 20; MIỄN NHIỄM mọi khống chế (`_lcCCFree` xoá sạch choáng/chậm/đóng băng/trượt/rối/hất bay mỗi tick, đầu update); không bị dải thạch Nyan nảy.
- (cũ) Đầu chạm địch: cắn 60 + tốc ×1.05 (trần ×3; 60 / hồi 0.5s / trần em tự đặt). Thân = tường chặn người + đạn (`_lcBlockShot`), không dame; chỉ đầu ăn dame (`_lcRayBlock`). Kín sân → ép tan địch còn sống (giữ từ bản cũ). Góc cổng chọn theo bên đứng, KHÔNG Math.random.
- Ảnh: avatar = bản GPT PHÓNG NÉT trung thành ảnh meme gốc (đúng dáng 1 tay duỗi, 1 tay giơ cạnh mặt). Ảnh có tay CHỈ dùng cho con mèo đi bộ trước khi vào cổng (anh dặn). ĐẦU rắn `LC_HEAD` (ảnh nhìn từ trên xuống, 2 chân trước gập) XOAY THEO HƯỚNG BÒ, tai chĩa về trước — đã thử mặt cố định nhìn ra màn hình và đầu có tay cắt từ avatar, anh đều bỏ ("đầu cố định trông không hợp lý").
  Đuôi `LC_TAIL` (ngắn, chỉ nhỉnh hơn chân sau) + khúc thân lặp `LC_BODY` cắt từ 1 ảnh GPT nhìn từ trên xuống; thân gầy 15% (`LC_BODY_K=0.85`); lát ở khúc cua nới rộng theo độ gắt (hết răng lược). Tiếng cắn `lc_chomp`. Info: "Nokia 1280 called. It wants its snake back."

## ☀️ LeSunshine (`lebronsunshine`, 12/11/2026) — khối `LB_*` / `_lb*` trong js/game.js
- ✅ (anh 30/11) vs TROLL FACE: bị NUỐT = CC CỨNG, ngắt hết (chài bóng / đập / úp rổ); trong bụng tới lượt chiêu thì CHỈ còn tiếng `lb_huss` + chữ HUSS văng ra từ MIỆNG Troll Face (`lbFx` huss có `m`). Bị NHỔ thì bay thẳng tới khi ĐẬP TƯỜNG (mọi meme: nhánh `_tfSpitT` xét đầu tiên trong moveLogic, không doAbility lúc bay, chốt 240 nhịp thay 45), cả 2 đều vào `_hardCC`.
  Đang bay lên ÚP RỔ (`_lbLeap`) thì Troll Face KHÔNG nuốt được → cú úp rổ gây dame trước. Dạng MẶT TRỜI giữ như cũ (bị nuốt vẫn đốt, nhổ ra không bay). Troll Face: ngậm 1.5s (trước 2s), hồi nuốt 3.5s (trước 4s) cho trận nhanh hơn.
  Trận Troll Face vs LeSunshine quay lại seed 8 → Lô 29-11.
- Thường: nửa người cầu thủ ném bóng (ảnh GPT `LB_THROW`, hoạt cảnh lấy đà/bật tới bằng code) · bóng trúng 3 lần → mặt meme (`LB_FACE`) gom sáng 0.9s → loé trắng (`LB_FLARE` nền đen, cộng sáng) → địch loá 2.5s, CHỈ có tiếng hiệu ứng
  · về 0 máu (`_lbDamage` ở đầu _takeDamageCore) → lướt ra giữa sân thành mặt trời (`LB_SUN`), phát `lb_song` (cả bài, lặp), thiêu 100/s, còn 3 vạch (mỗi đòn 1 vạch, cháy/độc không tính).
- (anh 27/11) BỎ chiêu loé sáng làm địch choáng (8s/lần) · mặt trời còn 2 VẠCH (đòn 1 → 500, đòn 2 thua) · sửa lỗi bóng đập MẤT (đứng sát mép trên → bóng tung quá mép, chạm tường bị xoá, không dame; giờ bóng đập bám mặt địch không xét tường — giả lập 9/24 trận lệch → 0/24) · info: "Everybody goes out partying. He dunks on you."
  ⚠️ Sau khi bỏ loé: giả lập thắng Smart Guy 8/8 nhưng thua Doge 0/8, Cheems 0/8 → YẾU, chờ anh quyết có buff không.
- ⚠️ GPT CHẶN vẽ tư thế mới của NGƯỜI NỔI TIẾNG (nhận ra từ ảnh mẫu, kể cả ảnh GPT tự vẽ) — vẽ được 1 ảnh ném bóng rồi bị chặn hết. Cần thêm tư thế → anh tự vẽ ChatGPT, hoặc làm chuyển động bằng code từ ảnh có sẵn.
- `lb_sing` / `lb_ult` (bản đầu) không còn dùng.

## 😱 Beluga gặp Giant Friend — TƯƠNG TÁC ĐẶC BIỆT (anh 01/12, js/game.js khối `BL_GF_*` / `_blGF` / `_blLW*` / `_blDust*`)
- Mọi tin nhắn (kể cả chữ đỏ) chỉ còn KÊU CỨU (ahh, ahhhhhhhhhhhhhhhh mommy, how can i fight this…) · lắc qua lắc lại hoảng loạn cả trận (vẽ, không đổi logic).
- Mỗi lần hét: zoom nhẹ (1.22×) + rung mạnh + tiếng `bl_ahh1` (hét Tom & Jerry, câu ngắn) / `bl_ahh2` (mèo hét, câu dài).
- Dính đòn đầu → ảnh mèo mếu khóc `assets/img/beluga/BL_CRY.webp` tới hết trận (⏳ CHƯA CÓ FILE: anh gửi ảnh, tách nền, cao 420px).
- Hết máu (chế độ có máy quay): zoom nhanh 1.9×, về lại ảnh thường, gõ "really bro, u want me fight this", tan thành BỤI bay theo gió (không vỡ mảnh).
  ⏳ Anh 01/12: câu cuối phải diễn NGAY TRƯỚC KHI BOM VĨ THÚ chạm Beluga (đòn mới của Giant Friend) → nổ → tan bụi trong gió nổ.

## 👁️ Giant Friend (`friendeldritch`, 11/11/2026; anh đổi tên 01/12, trước là "FRIEND - Eldritch Apocalypse") — khối `FE_*` / `_fe*` trong js/game.js
- 💣 (anh 01/12) GẦM MẠNH DẦN + BIẾN FORM: gầm mỗi 5s, mỗi lần +20 dame / luồng (20 → 40) và hồi 50 máu / luồng · gầm 1 → FORM 1 (không mắt mũi, quầng đỏ) ·
  gầm 2 → FORM 2 (khom, mắt vàng hồng) + sóng chấn răng cưa vỡ sàn quanh nó · lần 3 = BOM VĨ THÚ → FORM 3 (lông tua tủa, vẽ to 1.2×).
  Ảnh form: ảnh anh gửi, GPT upscale trung thành (skill ve-anh-gpt) → gkey → `assets/img/friendeldritch/FE_FORM_1..3.webp` (form 1 đã xoá chấm trắng theo anh).
- BOM VĨ THÚ: đứng tích tụ 2s (cầu đen tím viền đỏ nhỏ dần lên ~0.3 thân, trước mặt) → phóng vào vị trí địch → chạm = CHUYỂN CẢNH sang cutscene nổ nguyên khung
  (video Pinterest 745486544602906327 giây 2.6→hết, `FE_BOOM_00..63`, đặt giữa màn viền đen trên dưới) → kết liễu MỌI địch (không hiện số) → sàn vỡ, còn mảng giữa nham nhở ~3/4.
  Tiếng tự trộn có kiểm phổ: `gf_charge` (to dần) · `gf_fire` · `gf_boom` (chạm → hạ → khựng → cú cháy trắng → đá vụn + rung đất). Video mẫu chỉ có nhạc nền, không dùng được tiếng.
- 🩸 (anh 01/12, Mac làm) FORM 3 = SÂN HUYẾT NGUYỆT: biến form 3 xong → CẢ KHUNG VỠ KÍNH kiểu Sans (`_feShatPost`: chụp khung → nứt rỉ đỏ từ chỗ Giant Friend → mảnh rơi, chớp đỏ, 1.2s)
  → lộ sân `ARENA_THEMES.hell` (không có trong vòng chọn sân): trăng máu khổng lồ đập theo nhịp tim + máu rỉ / giọt rơi, xích treo móc, mưa máu xiên, hồ máu sủi bọt + gai địa ngục,
  sàn đá đỏ thẫm vết máu loang + khe nứt rực theo nhịp tim, máu nhỏ giọt từ gờ sân (`_hellSkyStatic/_hellSkyAnim/_hellFloorStatic/_hellFloorAnim`, băm theo tick).
  Cùng khối sân → vỡ sàn / mảng đảo sau cú nổ tự ăn theo bộ màu mới. Hết trận trả sân cũ (`_feHellReset` trong các dòng reset). Rồi mới tụ bom (pha `shat` giữa `pre` và `chg`).
  Nhạc `gf_bigshot` = BIG SHOT (Deltarune) Metal Cover by RichaadEB, đoạn cao trào cuối 275.4–288.3s (anh 01/12 tối bỏ One-Winged Angel "không thích theme FF", muốn Deltarune nhận diện cao, guitar điện) — phát lúc lộ sân mới, nhỏ (BG_LEVEL 0.5) + nhường tiếng nổ; hết trận vẫn phát qua cutscene nổ.
  Tiếng nổ +6 dB (`_playLoud` / BG_LEVEL.gf_boom 2.0) — là chỗ to nhất trận. Video Beluga vs Giant Friend seed 9 đã THAY TIẾNG (--redub).
- 🔧 (anh 01/12 tối) lộ sân mới → ĐỨNG 2s (`FE_HELL_WAIT`) → mới tụ; tiếng tích tụ `gf_charge` (3s, chấm CLAP) phát lúc BẮT ĐẦU tụ (trước kia phát lúc biến form, chìm dưới vỡ kính) ·
  tiếng nổ `gf_boom` mới (CLAP: cũ hạng 8/30 → "Nuke Bomb!" + "Big Explosion" chồng ở 0.95s) phát RIÊNG `_gfBoomPlay` (tiếng >3s qua playSample bị stopAllLongSfx cắt lúc hết trận → trước kia không nghe thấy) ·
  cutscene nổ màn DỌC phủ kín: `FE_BOOMV_*` 1080×1920 (`tools/x/boom-doc.py` dựng từ khung ngang: cắt quanh vòm nổ + dải màu mượt trên dưới); màn ngang vẫn dùng `FE_BOOM_*` ·
  Beluga gặp Giant Friend: BỎ tiếng la hét ahhh + tiếng fahhh (vẫn rút 1 số ngẫu nhiên để seed cũ giữ trận), khựng 0.25s sau câu cuối rồi nổ.
- Gặp Beluga: bom bay ~35% quãng thì DỪNG → zoom mặt Beluga gõ câu cuối → loá tím + vệt sáng ngang (meme bộ xương) + `bl_fahhh` 0.75s → cutscene nổ. Không cảnh chết / tan bụi.
- Quay: Beluga vs Giant Friend seed 9 (lúc phóng 2 con cách xa nhất). Mốc: form1 3.3s · form2 8.8s · bom 14.3s · Beluga 16.2s · nổ 18.9s.
- 💣 (anh 09/12) BOM VĨ THÚ NÂNG CẤP ("visual ảo hơn, không chìm vào nền, lực + nguy hiểm hơn, không phủ tối kiểu Maxwell"): tụ **5s** (FE_BOMB_CHG 300, đồng hồ pha tụ khoá 1 nhịp / tick — trước kia hàm bị gọi thêm, chạy nhanh ×1.2) · CHỈ tụ ở NỬA DƯỚI sân (đang ở nửa trên → pha `go` tự đi xuống y=0.7H) · cầu tụ TRÊN ĐẦU, ngay trên khối thanh máu 1 đoạn (`_hpTopY`), TO DẦN tới đường kính ≈ cả thân · màu TÍM → TÍM CAM tăng dần (`_feHeat`, ảnh mẫu anime anh gửi) · lõi plasma + luồng chakra xoáy = sheet Blender `tools/blender/gf_bijuu.py --part core|swirl --pal violet|fire` → `fx_sheet.py` (`FE_BJ_CORE_*`, `FE_BJ_SWIRL_*`) · quầng sáng CỘNG + viền rực + sét lách tách + quầng sáng dội sàn (không tối màn) · ĐUÔI = bộ phận RIÊNG mọc ra (anh: "giữ nguyên bản form 3, đuôi mọc ra tự nhiên"): GPT vẽ 1 cái đuôi đúng nét form 3 (`FE_TAIL.webp`), code uốn theo đường cong, 8 cái mọc so le, phóng xong thu vào (`_feTailsDraw`). (anh 09/12 tối "đuôi mọc ra từ người, không ghép · vươn ra tụ rồi đứng yên") gốc đuôi đặt trên ĐƯỜNG VAI (đo lưới), lượt 2 vẽ ngay sau thân (`_feTailRoots`, hook sau `_lastSprite`) phủ khúc gốc bằng LÕI ĐEN không viền (`_feTailCore`: lấy phần lông đen + co vào) → viền trắng thân đứt chỗ đuôi chui ra, liền 1 khối; chóp CỐ ĐỊNH quanh chỗ tụ (vòng cỡ cầu lúc nửa thời gian, cầu nở to nuốt chóp), không đung đưa · vùng cầu = TƯỜNG đẩy meme khác ra · tiếng: mỗi giây 1 tiếng nện trầm kn_boom_low + gf_charge (anh 09/12: thay bằng tiếng charge "magic charge up" 5s TRỌN pha tụ, dâng cao dần, đỉnh lúc phóng, không khai SND_LUFS cho rõ) · anh BỎ số đếm ngược. Thân ĐỨNG YÊN 1 chỗ lúc tụ (đi tới chỗ tụ trước, rồi khoá B.ax/ay); vùng trúng đòn phình ×1.7 (FE_CHG_HIT) — thân + đuôi đều ăn đòn, lúc dễ bị đánh nhất; thanh máu giữ cỡ cũ. · 🖐️ (anh 09/12 tối "form xấu, mọc ra 2 SHADOW HAND, 2 tay úp lòng vào nhau, bom tụ ở đó · k xài đuôi") BỎ ĐUÔI (xoá FE_TAIL): 2 cánh tay bóng tối mọc từ VAI (`_feHandsArm`, vẽ đè lên thân ngay sau ảnh thân) + bàn tay `closing` của bộ tay bóng tối có sẵn (Scared Hamster, cùng bộ vuốt 4 góc) dựng đứng 2 bên cầu, lòng tay quay vào nhau (tay phải lật gương), vẽ ĐÈ lên cầu (`_feHandsGrip`); cầu bé thì 2 lòng tay gần chạm, cầu nở đẩy tay giãn ra, bàn tay to theo cầu (≥1.2 thân / 1.4 bán kính). boot.js DEPS friendeldritch→scaredhamster (chế độ nhẹ mới tải ảnh tay). Vùng TƯỜNG gồm cả cầu + 2 bàn tay + dọc cánh tay (anh 09/12 "sao tay xuyên qua meme").
- 🔊 (anh 12/12) GẦM: hồi 5s (FE_ROAR_CD 300, lần đầu ~3.4s), 1 lần gầm = 10 luồng / 1.5s, mỗi luồng 20 dame (+20 mỗi bậc, bậc 3 = 60) lên MỌI địch + hồi 50 máu. Chuỗi bom (biến form → vỡ sân 2.7s đứng im → đi → tụ 5s) KHÔNG gầm. Ver 977 thử cho gầm lúc tụ → gầm bậc 3 giết hết địch trước khi bom nổ (2 đấu 1 không còn cảnh bom) → anh bảo BỎ, trả về như cũ.
- 🐉 (anh 12/12) TIẾNG GẦM = NGUYÊN BẢN file anh gửi (`dragon-studio-epic-dragon-roar-364481`, Pixabay), KHÔNG chồng lớp (bản Ver 965 chồng 3 lớp bị đục, anh chê "chả rõ tiếng gì"), cắt 0.20–1.75s = vừa 1 lần gầm 1.5s, phát bằng `playPrioritySample` ×2 → ÁT mọi tiếng khác (game hạ bus còn 0.22; máy quay: tiếng bắt đầu trong lúc dìm ×0.3).
- 💣 (anh 12/12) CHUỖI BOM MỚI: biến form 3 (0.4s đứng) → VỠ SÂN mà vẫn ĐI LẠI bình thường → sang sân Huyết Nguyệt 1s (FE_HELL_WAIT 60) là TỤ LUÔN ngay chỗ đang đứng (bỏ pha `go` xuống nửa dưới) → tụ đủ 5s là NỔ NGAY tại cầu trên đầu (bỏ pha phóng `fly`; riêng trận có Beluga vẫn phóng để có cảnh câu cuối). Nguyên nhân kẹt góc thật: Summoner gọi quân VỀ PHÍA địch → quân mọc trong thân Giant Friend; giờ Summoner gọi về phía XA địch, không đè lên địch nào (`_smnTick`).
- 🔊 (anh 09/12) GẦM: mỗi 3 luồng sóng âm có 1 cú BÙNG sóng âm 3D quanh thân (vành méo + gai năng lượng, Blender `--part roar` → `FE_ROAR3D.webp`), vòng sóng code cũ vẫn lan ra toàn sân.
- To gấp 2 Friend (size 88; anh hạ từ gấp 3), dùng CHUNG bộ chiêu + ảnh Friend: mọi chỗ kiểm tra Friend giờ là `_FR_TYPES.has(type)`; roster mặc định trỏ ảnh `assets/avatars/friend/*` (`_FE_SLOTS`).
- GẦM mỗi 5s (`_feTick`): 10 đợt sóng âm / 1.5s, mỗi đợt 20 dame lên mọi địch + quân triệu hồi, đẩy lùi nhẹ (rung ≤5 — rung >5 bật chớp trắng cỡ sàn).
- Địch sát người → Friend LAO NHẸ người tới húc 50 + đẩy lùi nhẹ (`_feTenTick`/`_feLungeOff`, chỉ dịch hình). Đã thử đuôi xúc tu → anh bỏ ("không ổn").
- 4 GÓC: địch vào vùng nhỏ (`_feCornerR` ~62) → tay bóng tối (`_rfArm`, đúng bộ tay Hamster) cào 100, mỗi góc hồi 1s.
- 🌑 `_voidOn()`: trận có Friend Eldritch HOẶC Scared Hamster → nền canvas NGOÀI sàn đen tuyền chỉ còn sao (`_voidSky`); SÀN GIỮ NGUYÊN MÀU (anh sửa: "canvas đen thôi, sàn giữ nguyên").
- Số em tự đặt: tốc 3.5, 1000 máu, gầm đầu tiên sau 3s. Info (theo lore phong ấn): "Sealed by four gods. Didn't take."

## 🤖 Mechanic Cat — Gundam (làm lại 11/11/2026) — khối `GD_*` / `_gd*` / `GD2_*` / `_gd2*` trong js/game.js
- Ảnh Gundam (cả 2 mẫu) quay mặt TRÁI → `g.flip = e.x > f.x`. 500 máu (`GD_HP`) + SHIELD = máu còn lại của mèo (đỡ trước, máu mèo giữ ≥1); vỡ → `_gdExplode` NỔ TUNG (không vỡ mảnh, cờ `_gdBoom`), mèo chết theo, KHÔNG lắp lại.
- Mỗi trận ngẫu nhiên `g.model`: 1 = Gundam beam (rig 6 bộ phận cũ; tia bắn đúng trục nòng `_gdBarrelA`; mỗi phát thứ 3 tích 2s → luồng to +50% + cháy);
  luồng to = chiếu LIÊN TỤC 2s vào chỗ khai hoả, mỗi 0.5s 50 + cháy; vòng va chạm Gundam 0.95× mèo; MỌI dame (kể cả chuẩn / giết ngay) đi qua Gundam, chết lúc đang lái → nổ (`_gdBoomFx`); thanh shield + máu có số; tiếng lắp `mc_gd_fly` / `mc_gd_lock` (cắt ngắn từ mc_sfx_craft vì đỉnh ở 2.17s → nghe chậm).
  2 = Gundam ĐỎ (ảnh anh gửi + 2 tư thế GPT vẽ `GD2_wind/GD2_slash`, cỡ/neo trong `GD2_META`): chỉ chém, kiếm khí `gdQi` bay TẦM XA tới hết sân (85, xuyên); tốc chém ban đầu 1 nhát/s, mỗi nhát +2% (tối đa ×4). Lắp dần từ chân lên (`GD2_BANDS`).
- 🎨 Mac đã cài Codex (`brew install codex`, đăng nhập bằng mã thiết bị: `codex login --device-auth` — anh đã bật tuỳ chọn này trong Cài đặt bảo mật ChatGPT).

## 🍞 Bread Cat - The Infinity Cosmic Power (`breadcat`, 2/11/2026) — khối `BC_*` / `_bc*` trong js/game.js
- Anh thiết kế: KHÔNG đánh thường. Cơ chế chốt 2/11 (thay bản bánh trôi nảy + đập trúng lưng): mỗi 3s (`BC_DROP_T`, kể cả lúc đang xoay) 1 lát bánh mì bơ (vẽ bằng code)
  RƠI TỪ THIÊN ĐƯỜNG rất chậm (4s, `BC_FALL_T`) xuống 1 điểm bất kì: cột sáng mềm từ đỉnh khung, bóng to dần trên sàn, bụi vàng, đung đưa như lá. Tối đa 4 lát nằm trên sàn (lát cũ tan).
  Mèo đi tới lát gần nhất ĐÃ CHẠM SÀN (không đuổi lát đang rơi); nhặt được → +100 máu (giữ từ bản cũ, em tự giữ) rồi MỚI xoay → BREAD PARADOX (nghịch lý mèo bơ):
  mèo cõng bánh mì xoay 3D quanh TRỤC NGANG (trục X) như GÀ QUAY XIÊN QUE (anh chốt 2/11, em từng hiểu nhầm thành con quay trục đứng): 90° thấy nóc bánh mì,
  180° lộn ngược, 270° thấy bụng/chân. Hiệu ứng theo GIF mẫu `cat-toast.gif` (đèn chớp, cột sáng, mưa tia lửa, vòng sáng 2 bên, hắt xanh), TĂNG DẦN trong 4s (`_bcI`, `_bcStage`):
  0–1s chỉ xoay chậm → 1–2s vòng sáng → 2–3s cột sáng + tia lửa + đèn chớp lác đác → 3–4s chớp dồn dập, sân tối, rung mạnh, hắt xanh.
  3D thật: `tools/x/inflate3d.html` thổi phồng ảnh 2D thành khối (viền ảnh → vòm phồng, mặt sau = ảnh lật, không cần mạng/tài khoản) rồi chụp sẵn 48 góc →
  `assets/img/breadcat/BC_SPIN.png` (lưới 8 cột, ô 256px, `_bcCyl` chọn khung theo góc). Đã thử + bỏ: lật thẻ phẳng (90° thành vạch), xếp lớp dày (sọc/bóng đen dày), quấn hình trụ (hình nơ).
  Cần 1 meme/đồ vật xoay 3D khác → dùng lại tool này (`?src=...&axis=x|y&n=48&fw=256&depth=0.6`). Phải xoay đủ 4s (216 + 24 tick co lại) mới nổ; đang xoay mà dính 3 đòn (DOT/cháy không tính)
  → `_bcBreak` gãy nghịch lý (3 chấm đỏ đếm đòn trên đầu). Gãy thì về ảnh gốc BC_IDLE, khựng 0.5s giật + bốc khói + tia lửa như máy hỏng (`B.jam`), rồi di chuyển lại bình thường. Không còn bất tử, không đứng hình cả sân (anh dặn 2/11).
  🌟 (3/11) Hút xong (`BC_BANG_AT`) → 2.8s TỐI ĐEN chỉ còn 1 VÌ SAO xanh-trắng (lõi + vệt loé ngang dài + tia toả + bụi sao) lớn dần, theo GIF mẫu `KwxeRW.gif` anh gửi (`_bcStarDraw`, `bcStarT`, `BC_STAR_T`)
  → 0.33s bùng trắng từ vì sao ra (`BC_FLASH_T`) → TRẮNG TINH (không quầng vàng), mèo ổ bánh mì ĐI QUA ĐI LẠI giữa khung, thanh máu ∞; máy quay KHÔNG zoom (giữ khung toàn sân, `_camUpdate` nhánh `bcStarT`) — anh muốn cảm giác trống trải; loop chạy thêm ~12s để thấy mèo đi.
  BIG BANG: xoá sổ mọi địch kiểu Hollow Purple (`_mwErased`, không xác) + `_summonFoes` → loé TRẮNG TINH (`_bcWhiteDraw`, không sàn/viền/chữ), chỉ còn
  ổ bánh mì BC_LOAF lơ lửng, thanh máu ghi ∞ → hết trận. Tiếng: `bc_spin` (myinstants jet-engine-startup, rít to dần), `bc_zap` (điện chập lúc đèn nháy).
  (17/11) Hút vào = `bc_suck` (tiếng nổ siêu tân tinh phát NGƯỢC, đỉnh đúng lúc co về 1 điểm — `blackhole` cũ bị nhạc + động cơ át), nổ = `bc_bang` (cùng tiếng phát xuôi, có dải cao) + `ep3_end_boom` (chỉ toàn trầm <200Hz, loa điện thoại gần như câm).
  Nhạc Interstellar "Mountains" (`bc_interstellar`, anh tải 18/11) chạy từ lúc mở lỗ hổng (rt 130) tới hết trận (cả bài 18.9s), ra menu là tắt.
  Thân ẩn tới hết màn tối có vì sao (`fused`) — trước lộ ảnh thường + thanh máu 1 khung lúc co về 1 điểm; chỉ màn trắng mới vẽ ổ bánh mì đi lại.
- Ảnh anh gửi (Desktop): dạng thường mèo Xiêm nằm (BC_IDLE, quay mặt TRÁI), BC_BUTTER + BC_LOAF tách từ tấm 2 ảnh. Con số (100 máu, 3s, 200 tick xoay) em tự đặt.
- Anh gửi TikTok mẫu effect (@ai.disruptor/video/7593888307130649859) — trình duyệt chạy ngầm trên Windows KHÔNG mở được video TikTok; Mac dùng skill `xem-video` để xem và chỉnh lại effect cho giống.

## 😾⛓️ Angry Cat (`angrycat`, 17/11/2026) — khối `AC_*` / `_ac*` trong js/game.js (cạnh `_findClosestEnemy`)
- Ảnh: GPT phóng nét trung thành đúng con mèo xám trắng tai cụp anh gửi (bỏ tay người + cột đen), GIỮ NGUYÊN mặt gốc cả trận (anh: "không cần thêm biểu cảm") — `AC_CALM`.
  Dáng ảnh gốc = 1 tay bám cột (phía tường) + 1 tay giơ (`AC_PAW`, phóng móc + nắm địch). Mũi lao kiểu Scorpion `AC_KUNAI` + đoạn xích lặp `AC_CHAIN` (GPT nền xanh).
  Sát tường / đang ra chiêu → `AC_GRIP` (tay phía tường vươn ra bám hẳn vào mép sân, ảnh bám bên PHẢI; bám tường TRÁI thì lật). Không vẽ cột / đổi mép sân (anh: "để sân nguyên bản").
- KHÔNG dính tường cả trận (anh 17/11 bắt lỗi): trong 4s hồi chiêu (cả trúng lẫn trượt) đi lại như meme thường; hồi xong thì chạy ra tường trái/phải GẦN NHẤT (`_acMove`). Chạm tường lúc hết hồi chiêu → `_acTryGrab` (gọi đầu `bounceWalls`) bám vào (`A.grab`, tâm = `_acHalfW` cho tay chạm mép), nhịp sau phóng móc → phóng móc + "GET OVER HERE" (`ag_getoverhere`, giọng Mortal Kombat có bản quyền)
  → trúng: kéo về (`_acHeld` = nạn nhân bị khoá như `_mmHeld`, không tham gia `_bounceFighters`), quật qua đầu nện vào tường PHÍA TRÊN mèo 3 lần × 50 × (1 + tức/100), rồi hất văng.
  Con miễn hất bay (`_mmCanLaunch` false: Long Cat, Larry, Chonky…) → chỉ ăn 1 cú, không kéo.
- Tức: bị đánh +5 (không tính DOT), mỗi giây −1, tối đa 100 = +100% dame. Hào quang shader (lửa cam → đỏ → thêm lửa đen từ 70). Cú nện: bụi + đá vụn + vòng xung kích to dần theo dame, ≥80 sóng bóp méo, ≥90 vỡ đoạn rào tường. Tiếng nện đã giảm nhỏ (anh: "đau đầu") và cắt sau 0.45s (anh: hết va tường là ngắt, không để vang). Giọng GET OVER HERE nâng tông ×2.0 rồi chậm lại 10% (bản anh chọn) cho non nớt như mèo con (anh chê bản kéo chậm "giống phụ nữ lớn tuổi" — đừng atempo chậm).
- Bộ skill cũ của Angry Cat (thanh tức + hòm đồ 10 vũ khí + bom nguyên tử) anh bảo để cho 1 con khác → nằm trong `git stash` trên Mac ("WIP Angry Cat 17/11"), dùng tiền tố `AG_` (không đụng `AC_`).

## 🥣 Crunchy Cat (`crunchycat`, 18/11/2026) — khối `CC_*` / `_cc*` trong js/game.js (cạnh `_findClosestEnemy`)
- Ảnh: 12 khung nhai tách từ GIF tenor "cat crunch" (`video-sang-sprite`, đoạn 0.15–1.0s — đoạn sau zoom sát quá, tai chạm mép), mép dưới làm mờ (ảnh cận bị cắt ngang). `CC_IDLE` = khung miệng khép, cũng là avatar.
- KHÔNG đánh thường. Trận có Crunchy: mỗi 1.5s 1 hạt (8 hình GPT nền xanh `CC_K0..7`) bay từ ngoài sân đáp vào điểm bất kì (tối đa 8 hạt). Meme NÀO chạm hạt cũng ăn (không ai chủ động đi tìm, như lát bánh Bread Cat):
  đứng yên ngấu nghiến (`_ccEat`, khoá như `_mmHeld`), vòng tiến độ trên thanh máu. Crunchy 2s, mỗi hạt xong −0.2s (tối thiểu 0.2s) → +100 máu, 100 dame MỌI địch (cả quân triệu hồi). Meme khác: ăn 1.5s, mỗi 7s mới được 1 hạt (`_ccNext`, anh 18/11), 1/4 hiệu lực (+25 / 25).
- Tiếng (anh 18/11 sửa lại vì em gán ngược): `cc_nom` = mèo thật nhai hạt rau ráu — CHỈ Crunchy (cắt theo thời gian ăn) · `cc_gulp` = meme khác chỉ "khợp" 1 cái (myinstants "Chomp") · `cc_bite` (CRUNCH lúc gây dame).
- Hạt rơi mỗi 1s, điểm đáp cách chỗ hạt trước ≥ 1/3 bề ngang sân và ngoài tầm cận chiến của mọi meme (`size*2.2`). Ảnh: đã bỏ đuôi thừa + lông lòi ra, làm mềm viền. Info: "Diet starts tomorrow. Damage starts now." (anh chọn).

## 😴💭 Snooze Cat — GIẤC MƠ (18/11/2026) — khối `SN_*` / `_sn*` trong js/game.js (trước `_blPick`)
- ⏱️ (anh 22/12 "speed up, theo quy tắc cảnh cut k quá lâu") Giấc mơ còn ~nửa: ác mộng 4.6s → 2.5s (báo trước 0.5s · xiên → thả 1.5s · dìm 1s), mơ đẹp 4s → 2s. Tổng dame GIỮ (4 nhịp × 40 = 160 + cháy, nhịp đầu rơi đúng lúc nhúng), hồi vẫn 150. Số ở `SN_HELL` / `SN_HEAV` / `SN_PRE`; các mốc giây cũ ghi bên dưới (3.6s, 3s, 2s, 1s) đã hết đúng. Ngủ / bắn Zzz thường không đổi.
- 💤 (anh 24/11) Mọi chiêu NHANH HƠN 20% (`SN_CYC`=100 ngủ / thức, `SN_ZCD`=17 khung / quả, `SN_ZSPD`=3.84) · đạn đổi từ bong bóng xà phòng về lại CHỮ Zzz (`isZzz`), trúng = tiếng đánh thường (bỏ khỏi `CHARS_OWN_SOUND`). Bong bóng 💭 báo giấc mơ giữ nguyên.
- Cơ chế cũ giữ nguyên, dame tăng tiến +5/s (18/11 thử giảm còn +4, anh cho về như cũ). Mỗi lần lăn ra ngủ `_snRoll`: tỉ lệ mơ 20%, mỗi giấc không mơ +10%, mơ xong về 20%;
  mỗi giấc mơ 1 lần/trận, không mơ 2 giấc liền. Mơ thì KHÔNG bắn Zzz, không cộng dồn thời gian ngủ; giấc ngủ kéo dài bằng giấc mơ (`_snSleepT`).
- Vào / ra mơ: màn hình gợn sóng như nước (`_snPost`, dời từng dải ngang) + cả sân đổi nền (`SN_HELL.jpg` / `SN_HEAVEN.jpg`, GPT vẽ cùng chất phim hoạt hình cổ anh gửi).
- 😈 Ác mộng (3.6s): Snooze run run + mây đen / vạch u ám kiểu manga trên đầu (`_snGloom`), bong bóng hiện cảnh địa ngục. Lửa bốc từ mép MÀN HÌNH (không vẽ theo mép sân — từng tạo viền chữ nhật lạ).
  Mỗi meme địch: quỷ (3 tư thế `SN_DEVIL_0..2` — GPT vẽ lại từ ảnh anh gửi, chỉ đưa ảnh con quỷ đã cắt; đưa cả cảnh phim thì GPT chặn) + vạc (`SN_CAULDRON`) đặt chỗ meme đứng
  nhưng ĐẨY XA Snooze (`need=cw*1.5`), quỷ đứng phía xa Snooze. Xiên nhấc bổng (đầu chĩa tư thế giơ) → chọc nhúng vạc: meme bám đầu chĩa, giãy giụa, nửa dưới bị thân vạc + nửa trước mặt dầu che.
  Dầu sôi vẽ bằng code (anh: "lõm bõm, đừng để hình cứng"): bong bóng phồng → vỡ loang, vệt sáng trôi, hơi bốc, bắn dầu lúc tõm. 80 dame/s × 2s + cháy từ lúc NHÚNG (5s); đinh ba XUYÊN qua giữa người meme (tâm meme lùi sau đầu chĩa theo `SN_FDIR`, chĩa nằm SAU lớp meme — không vẽ đè, anh dặn); quân triệu hồi có máu cũng ăn dame. Kết thúc: kính vỡ (`ep3_glass`).
  Meme không hất bay được (`_mmCanLaunch` false) thì chỉ ăn dame tại chỗ. Nạn nhân khoá bằng `_snHeld` (như `_acHeld`).
- 😇 Mơ đẹp (3s): bong bóng = mèo Happy nhảy (`SN_HAPPY_01..04`, 4 khung sạch từ GIF tenor "happy happy happy" — các khung khác nhoè / dính nền), cột sáng + bậc thang (`SN_STAIRS`) thả xuống, bàn tay thần (`SN_HAND`) xoa đầu 3 cái × 50 = +150.
- (18/11 sửa theo anh) Lần ngủ ĐẦU không mơ (`S.n`). Trước giấc mơ hiện bong bóng báo trước 1s (`SN_PRE`, `snDream.t<0`, chưa chuyển cảnh), vào mơ là bong bóng biến mất.
  Ác mộng: chỉ còn vạch u ám kiểu manga trên đầu (bỏ mây đen), Snooze giãy giụa vặn mình (`rotation`), TỰ TRƯỢT ra chỗ trống không đè vạc + quỷ (`D.fgo`). Máy quay giữ toàn sân lúc mơ.
  Quỷ vẽ lại theo ảnh anh gửi (đã xoá Tom) trên nền HỒNG (`#FF00FF`, tự tách nền — nền xanh ăn mất chĩa + giày xanh), 3 tư thế chung 1 tỉ lệ (ảnh chừa 22% trên cho chĩa giơ).
  Vạc tối đa 28% bề ngang sân (sân có khi chỉ ~530×510); quỷ luôn đứng phía xa Snooze, vạc dịch vào cho quỷ đủ chỗ. Beluga bị dìm nói trong bong bóng chat: "dont call a doctor. call a priest 💀".
  Beluga thấy giấc mơ → câu riêng `BL_DREAM`. Lúc tỉnh: ảnh `SN_AWAKE` (ngồi thẳng, mắt lim dim — GPT vẽ sát ảnh gốc). Đạn: bong bóng xà phòng mỗi quả 1 cỡ (`isSnBubble`), trúng là nổ + `sn_pop` (thay Zzz).
- Tiếng: `sn_dream` (đàn hạc) · `sn_laugh` (quỷ cười) · `sn_fire` · `sn_splash` + `sn_sizzle` (tõm + xèo) · `sn_heaven` (hợp xướng) — myinstants.
- 🍌 Banana Cat (18/11, anh dặn): địch dẫm vỏ → trượt (`_slipBanana`, tối đa 4s) tới khi ĐẬP TƯỜNG rồi mới ngã ngửa sõng soài 1.5s như vỏ chuối Poor Dog (`_pdSprawl` + `pd_fall`). Hết 4s chưa chạm tường cũng ngã.
- 🐳 Beluga thấy mơ đẹp của Snooze: câu đầu luôn là "grandma? is that you??" (`BL_DREAM_FIRST`).
- 😈 (18/11 tối, anh dặn) Ác mộng dàn cảnh CỐ ĐỊNH: vạc to (~42% bề ngang) giữa sân, quỷ đứng bên phải; meme địch tự đi tới đầu chĩa (`v.st`) → bị xiên → dìm SÂU (chỉ lộ đầu + vai, `oilY+s*0.3`); Snooze lui góc trên trái. Hết mơ: meme đứng ngay dưới vạc (`v.drop`) và đánh tiếp, không dịch về chỗ cũ.

## 💀 Sans - The Unknown (`sans`, 20/11/2026) — khối `SX_*` / `_sx*` trong js/game.js (trước `_snImg`)
- Vào trận = thế giới Undertale (`_sxUt()`): `_floorDraw` → `_sxFloorUT` (đen + khung trắng), trời đen, viền đá ẩn, thanh máu `_sxHpBar` (vàng / đỏ / KR tím), body `ut-mode` (css/game.css). Sans ảnh pixel `SX_PIXEL` (cắt từ ảnh HUD anh gửi — tạm, anh gửi file sạch thì thay).
- (anh 24/11) CHỈ 1 MÁU + 25 LẦN NÉ (`SX_DODGE`): MỌI dạng dame (cận chiến, đạn thường, dò đường, tia, nổ, AOE, aura, cháy, độc) → `_sxDodgeHit` trong `_takeDamageCore` trừ 1 lần né + MISS; dame liên tục cùng nguồn tối đa 1 lần né / `SX_DOT_GAP` 0.5s. Hết né → dính 1 đòn là gục. Số né còn lại vẽ cạnh thanh máu (`_sxDodgeTag`). Đã bỏ luật chỉ-cận-chiến + lách đạn (đạn giờ trúng Sans).
- (anh 24/11) ĐÃ BỎ khung hình kiểu Naoya khỏi Sans — anh để dành cho Jotajo Cat; code `_sxStartTp` / `_sxFreezeTick` / `_sxEndTp` còn giữ để mang sang. Đầu rồng giờ mỗi `SX_GB_CD` 4s gọi 1 lần, lần thứ n = n đầu (trần an toàn `SX_GB_MAX` 12), chốt vị trí địch lúc hiện (bỏ bám đuổi, né được như bản đầu), trúng tia → cháy LỬA XANH như Adolf (`burn` 4s, 10 dame / 0.5s, `_sxBlueBurn` đổi màu lửa). Sprite `SX_BLASTER.webp` vẽ lại 24/11 (sọ rồng mõm dài, mắt xếch, hàm tách ở `SX_GB_JAW` 0.805, con ngươi trắng loé lúc sắp bắn), to ×1.5 (`_sxGbH` 138), tia giữ bề rộng cũ (`_sxBeamBase` 92).
- Gaster Blaster: ngoài mép sàn, tích tụ 1s, tia 100 (cơ chế mới 24/11 ở dòng trên).
- Sau 8s vào trận (`SX_REAL_T`, anh 20/11) (không theo máu): `_sxPost` chụp canvas → mảnh Voronoi vỡ (d3) → sàn tím cũ. Dạng thổi kèn `SX_PLAY_0..2` (GPT từ ảnh anh), nhạc `sx_megalovania` (sax cover anh tải, 0.1→60s), từ 7.79s Electric Guitar Cat chơi `piano_megalovania` lệch −0.04s (đo chroma + onset, tự kéo lại khi lệch >0.06s), từ 15.79s Bongo Cat gõ theo phách (120 BPM, phách đầu 0.29s). (anh 24/11) ĐÃ BỎ aura lửa xanh tới hết trận — lửa xanh giờ CHỈ là cháy khi trúng tia đầu rồng.
- Địch thua Sans: `_sxAshSpawn` (cháy thành tro) + tiếng `sx_dust` thay `death_break`.
- Em tự đặt: trần đầu rồng 12, dame liên tục 1 lần né / 0.5s, Sans không có đòn đánh thường, di chuyển mặc định.

## 💻 Cat.exe (`catexe`, 23/11/2026) — khối `CX_*` / `_cx*` trong js/game.js (ngay trước khối Commander Cat)
- Thiết kế anh gửi 23/11 (bản "Tích lũy lỗi → System Crash"). Ảnh = 2 ảnh gốc anh để ở Desktop (mặt nghiêm `CX_RUN`, mặt ngáo `CX_NR`), tách nền rembg CPU, cắt CHUNG 1 khung → đổi dạng không nhảy cỡ. Tia sáng sau đầu trong ảnh ngáo đã gọt bỏ, vẽ lại bằng code (`_cxFlareDraw`).
- Không đánh thường, chỉ húc: 55 / cú (CD 0.5s mỗi mục tiêu). Va chạm địch / tường +20% RAM (CD 0.35s), thanh RAM 5 ô dưới chân.
- Lag (anh 23/11 chốt: CHỈ lúc Not Responding, RAM thường đi mượt): `_cxUpdate` chạy logic ở vị trí THẬT (gx,gy) rồi trả thân về chỗ đang hiện (fx,fy), 0.3s nhảy 1 lần (`_cxLagStep`): 22% giật LÙI về chỗ cũ, sát tường 10% văng RA NGOÀI sân, đang ở ngoài thì 25% kẹt thêm nhịp, còn lại giật về. Hết 10s Not Responding mà đang ở ngoài (`_cxLagEnd`) → rơi (`_cxFallStart`, tiếng XP Shutdown, nhỏ dần + xoay 1.4s → `_susEject` thua thẳng). Hiếm — anh lọc seed khi muốn có cảnh này.
- Méo mặt (video Facebook anh gửi 23/11 — filter đấm méo mặt): ai va vào nó lúc đang ngáo (cả bản sao) → `_cxDent` thêm 1 vết (tối đa 10), `_cxDented` bẻ điểm ảnh của chính ảnh meme đó (đẩy theo hướng cú húc + co về tâm vết) + bầm hồng, mỗi tư thế dựng 1 lần rồi chỉ bẻ thêm vết mới. Cú húc làm bẹp mặt 1 nhịp (`_cxSqT`).
- RAM 100% → NOT RESPONDING 10s (`CX_NR_T`; mô tả anh ghi lúc 10s lúc 4s → em chọn 10s): ảnh ngáo, tiếng XP Error, loé sáng sau đầu, nhiễu RGB, thanh máu xanh BSOD, lao thẳng nhanh nhưng giật lag (dội tường bẻ về phía địch), mỗi cú giật để lại 1 bản in kiểu kéo cửa sổ XP, cứ 0.6s 1 bản sao treo hình (giữ 3) chặn địch như tường + 45 treo. Mọi cú húc treo `Loading… N` trên đầu địch (65 / cú); hết giờ (hoặc Cat.exe chết / rơi) nổ dồn + 20% sát thương chuẩn (`_cxRecover`, tiếng XP Critical Error).
- Số dame / xác suất đều em tự đặt (đo vài trận 23/11: thua sát Ricardo, Commander; rơi khỏi sân 1/6 trận).
- ❓ (anh 02/12) Rơi vực (`_cxFallStart`) → xem 0.45s cú rơi rồi máy ZOOM NHANH vào đối thủ (`CX_HUH_Z` 2.25), 3 dấu `?` bật ra lần lượt trên đầu (ngơ ngác), tiêu đề mờ đi cho khỏi đè chữ, ~2.9s rồi nhả máy cho cảnh thắng (`cxHuh`, `_cxHuhCam/_cxHuhDraw`). Chỉ máy quay + vẽ, không đổi diễn biến. Rơi vực hiếm: vs Chill Guy chỉ 1/20 seed (seed 6, sân xmas).

## 🐱 Battle Cat (`battlecat`, 26/11/2026) — khối `BTC_*` / `_btc*` trong js/game.js (ngay sau khối Cat.exe)
- 💰 **LÀM LẠI 03/12 (anh): cơ chế TÍNH TIỀN.** Mọi dòng "mốc máu / sóng xung kích / lỗ thủng Cat God" bên dưới là bản CŨ, đã bỏ.
  Xu = 50 × 2^(giây không dính đòn / 3) (`BTC_M0`, `BTC_DBL`). Dính đòn → văng xu → tụ thành con đắt nhất mua nổi, đếm lại. Cháy / độc không làm văng xu; chưa đủ 100 xu thì dính đòn KHÔNG mất xu (gặp con đánh dồn như Huh Cat mới gom được).
  Bảng giá `BTC_TIERS`: Wall 100 (3s) · Leg 150 (4.8s) · Macho ×2 250 (7s) · Can Can 450 (9.5s) · Titan 800 (12s) · Bahamut 2000 (16s) · Cat God 5000 (20s, tự mua ngay không chờ dính đòn).
  🆕 (anh 05/12, Ver 877) MỖI CON CHỈ GỌI 1 LẦN / trận (`B.used`, bảng giá gạch chéo đỏ con đã gọi) · mỗi con đã gọi → xu tăng nhanh ×1.1 (`BTC_RATE_UP`) · đủ 2000 xu mà chưa có Bahamut → TỰ GỌI Bahamut (`BTC_AUTO`), không chờ dính đòn · dính đòn mà không còn con mới nào mua nổi → GIỮ xu.
  🆕 (anh 23/12 "triệu hồi khi bị nhận dame như bt, k nhắm tới Bahamut hay gì nữa") BỎ tự gọi Bahamut ở 2000 + tự mua Cat God ở 5000: MỌI con chỉ ra KHI DÍNH ĐÒN. Mỗi con vẫn 1 lần / trận.
  🐛 (23/12) LỖI từ Ver 991 (12/12) tới Ver 1098: ghi chú khiên Wizard dán cùng dòng nuốt mất `_btcOnHit(this)` trong `takeDamage` → Battle Cat dính đòn KHÔNG gọi con nào, chỉ ra Bahamut tự gọi; A Lotta Damage cũng không rút cưa (`_ldTaken`). Đã tách dòng. Bài học: chèn code giữa dòng dài thì ghi chú `//` phải ở CUỐI dòng.
  ↩️ (anh 06/12) BỎ luật dưới: Titan về lại shop cho MỌI trận — vụ bỏ Titan 05/12 chỉ là can thiệp cho đúng 1 trận (trận nào cần thì dùng --inject riêng, không đổi game).
  🆕 (anh 05/12, Ver 885) KHÔNG MUA TITAN nữa (`skip:true` trong BTC_TIERS, `_btcBest/_btcNext` bỏ qua, ô bảng giá không sáng): gọi hết con nhỏ thì dính đòn GIỮ xu → tích thẳng 2000 tự gọi Bahamut. Combo Bahamut 10 cú (`BTC_BAHA_N`, trước 6). Đo 10 trận vs Violin Mosquito: 6/10 có Bahamut, seed 8 trúng 17 cú.
    Giả lập 10 trận (Huh Cat 5 thắng 5, Popcat 5 thua 5): chuỗi hay ra Wall → Leg → Macho → Can Can rồi trận hết trước khi tới Titan 800 / Bahamut 2000 → Bahamut CHƯA ra trận nào.
  Anh dặn: con rẻ be tầm Battle Cat (Wall / Leg / Can Can cao hơn vì người dài), từ Titan mới to · Wall Cat KHÔNG dame, chỉ húc đẩy · cắn 50 · con gây dame bằng chạm phải nghiêng người húc.
  Cat God = UNCREATION (`_btcGodStart`, 1.6s): dáng tranh Creation of Adam, ngón tay chạm → máu tụt 8 nấc → mặt thần kín màn hình → xoá sổ đúng 1 đối thủ gần nhất.
  Bảng giá dưới sàn (chỗ CTA cũ) `_btcShopDraw`, chỉ hiện khi có Battle Cat. Titan + Bahamut lấy từ Summoner Cat sang.
  🎞️ (anh 06/12) Leg / Macho / Titan / Bahamut = HOẠT CẢNH THẬT của game (bảng `BTC_AN`, lưới khung webp: đi lặp + khung đánh khớp tick trúng đòn, bị stun đứng 1 khung). Nguồn: dữ liệu gốc imgcut/mamodel/maanim ở battlecatsinfo.github.io (`/img/u/<id>/a` + `c<dạng>.png`; Titan id 8 dạng 0, Bahamut 25/0, Crazed Macho 91/1, Leg 3/1) dựng bằng repo github `battlecatsinfo/battlecats-animation-typescript` (bundle esbuild `--charset=ascii`, chạy trong trình duyệt ngầm, bỏ phần tên chứa 影 = bóng). Macho gốc chỉ ~100px → làm nét Real-ESRGAN x4plus (`~/tools/realesrgan`, nền trắng + alpha riêng cho khỏi viền đen). Con mới cần làm tương tự → theo đúng cách này.
  Ảnh Leg Cat / Can Can Cat tách từ video game (BTC_LEG, BTC_CANCAN = dải 6 khung múa). Dò seed xem đã mua con nào: `sim.js battlecat --vs X --extra "(fighters.find(f=>f.type==='battlecat')._btc||{}).log"` ("125" = Wall, Leg, Titan).
  ⚠️ Gặp con không gây dame trực tiếp (Chill Guy, Banana Cat) thì lần nào cũng ra Cat God ở giây ~20 → đừng ghép trận đó nếu không muốn.
- ⚠️ (anh 01/12) Bị DỨT ĐIỂM trước mốc gọi (1 đòn từ trên mốc xuống 0) là THUA LUÔN, không kịp gọi mèo / Cat God — đúng luật, code đã thế (`_btcTick` chỉ xét mốc khi `hp>0`). Không ép trận lúc nào cũng có thần; lọc seed thì chấp nhận cả trận này.
- Ý tưởng fan "Meme idea number 2" anh dán 26/11, anh giao: thêm vào game + cân chỉ số, VFX / hình / tiếng em tự lo.
- Ảnh: lấy ảnh gốc trên Battle Cats Wiki (fandom: `000_1` Cat, `001_2` Wall Cat = Tank Cat dạng 2, `091_2` Crazed Macho Cat = Crazed Cat dạng 2, `E_367` The Cat God bay nằm + `E_419` Cat God đứng)
  → GPT vẽ lại y nguyên lên phông xanh (skill ve-anh-gpt) → `gkey.js` → webp. Cat God bản gốc trần truồng bị GPT chặn (safety) → vẽ lại kèm KHĂN QUẤN HÔNG trắng y bản Cat God đứng (`E_419`), giữ nguyên tư thế bay.
  Ảnh: `assets/avatars/battlecat/`, `assets/img/battlecat/BTC_WALL|BTC_MACHO|BTC_GOD.webp`.
- Tiếng (myinstants, trọn file): `btc_meow` (kêu 10s/lần; thần kêu trầm rate 0.7), `btc_bite` (lặng 0.34s đầu → phát từ 0.3s), `btc_crit` + `btc_savage` (sóng xung kích / đòn thần), `btc_god_bgm` (Battle Cats UL final boss theme 59s, chỉ phát lúc thần hiện, tắt dần).
- Cơ chế: 1000 máu (fan 800), không đánh thường, CHẠM địch = CẮN 75 / 0.7s (fan 50). Meow 10s (fan). Số fan đề thua 7/7 trận thật (26/11: Cheems, Doge, Gigachad, Cat.exe, Crying Cat, Ricardo, Grumpy — địch còn ~500 máu) → buff; lần 2 (cắn 60/0.8s) thắng 1/8, địch còn 70–770 → buff tiếp lên 75/0.7s. CHƯA đo lại sau lần buff cuối.
  ⚠️ (anh 27/11) ÉP TỈ LỆ: mốc đổi thành 800 / 400 / 200; mốc 800 + 400 = Wall Cat + Crazed Macho Cat LẦN LƯỢT (mỗi loại 1 con, loại ra trước ngẫu nhiên), mốc 200 = CAT GOD chắc chắn, KHÔNG sóng xung kích / hất văng (anh bỏ 27/11: hất văng đẩy Friend ra khỏi lỗ → Battle Cat rơi 1 mình, không ra hoà) (mốc 100 thì Friend cắn 1 phát chết luôn, không kịp gọi). Bỏ 49/49/2. Giả lập: vs Friend thần ra 12/12, hoà 2/12 · vs Doge thắng 8/12.
  (cũ) Mốc 500 / 200 / 50 máu (fan) → SÓNG XUNG KÍCH (`_btcShock`): hất văng địch trong 270 (16 → 9 tốc), bất tử 1s (`_btcImmune`, hiện IMMUNE), xong gọi mèo (1 đòn lố qua 2 mốc → 2 con).
  Wall Cat 49%: 500 máu (fan), ăn 75% dame, khiêu khích (`_btcTauntK`: địch thấy nó gần gấp 2.5), chạm 10 / 0.8s, đi chậm 0.6×.
  Crazed Macho Cat 49%: 100 máu (fan 75), cắn 125 (fan) / 1s (em đặt), đi nhanh 1.15×.
  → (anh 27/11) Macho LAO THẲNG vào địch gần nhất (trước đi lang thang, 1vs1 không bao giờ chạm → "không tác dụng gì") + đổi CẮN thành HUÝCH: mỗi 2s combo 2 cú trái–phải, mỗi cú cả thân lao vào địch, 63 + đẩy lùi NHẸ 1.5 / 3.5 (anh: "huých nhẹ thôi"), tia va chạm `shove` riêng. Giả lập (bản cắn 2s): vs Friend 4/10, Doge 6/10, Cat God vẫn ra 12/12.
  🎨 (anh 06/12 tối) Cat God = CUTSCENE BÍCH HOẠ "Sáng tạo Adam" ~3s (`_btcGodScreen`, toạ độ màn hình, cạnh `_feBoomScreen`): 0–0.45s thần phóng vào sân → chớp trắng cắt sang bích hoạ (nền GPT `BTC_FRESCO.webp`: đồi + trời + áo choàng đỏ, KHÔNG người) — Cat God (ảnh gốc vốn đúng dáng Adam) nằm trên đồi trái, đối thủ (khung đang vẽ, khoá dáng, nướng tông vữa `_btcFrescoBake`, mép dưới tan) trong lòng áo choàng = chỗ của Chúa → 1.35s cận khe hở, ngón tay rướn → 2.05s CHẠM (chớp trắng + khung đen + tia) → nứt từ chỗ chạm, đối thủ bong từng mảng vữa rơi + chữ khắc UNCREATION → 2.8s xoá sổ → 3.0s chớp về sân. Bố cục: `BTC_FR`.
  Cat God 2%: `_btcGodStart` → chạy theo thời gian THẬT ở tầng loop như cảnh Evil Gary: đứng hình cả trận, sân tối + cột sáng trời, thần hạ xuống 4.2s, meow 4.5s, 5.3s ĐÒN (anh đổi 26/11, bỏ giết sạch): CỘT SÁNG xuyên dọc CẢ MÀN HÌNH + impact frame → CHƯỞNG THỦNG 1 LỖ TRÒN giữa sân (bán kính 27% cạnh ngắn, `btcHole`, nhìn xuống trời sao, vành nứt) → ai đứng trên lỗ (CẢ PHE MÌNH, kể cả Battle Cat, cả quân triệu hồi) rơi xoáy xuống lỗ 1s rồi `_susEject` (thua thẳng). Đứng ngoài thì sống → có thể hoà / tự hại đội. Lỗ liền lại 1.2s.
- ⏳ (anh 06/12 tối, THAY mục nâng cấp shop ngay dưới) THỨC TỈNH TỰ ĐỘNG: mọi con trong shop (trừ Cat God; Can Can không có dạng tiến hoá) ra sân có SỐ ĐẾM 5s trên đầu (`BTC_AW_T`, `_btcAwDraw`) → hết giờ `_btcAwaken`: lên dạng tiến hoá DUY NHẤT, hồi đầy máu, máu tối đa +200 (`BTC_AW_HP`), dame +30%. Shop KHÔNG bán nâng cấp nữa (con đã gọi: sống = icon dạng hiện tại, chết = X). Bỏ Jamiera + Crazed Bahamut: Titan → Mythical Titan · Bahamut → Awakened Bahamut.
- ⬆️ (anh 06/12) NÂNG CẤP trong shop (`BTC_UP`, `_btcCanUp/_btcOpen/_btcPrice`): mỗi con triệu hồi CHỈ 1 MẠNG; mua lại con đang SỐNG = nâng lên dạng tiến hoá trong game gốc, giá = 50% giá gốc, mỗi cấp +50% máu tối đa (hồi đầy) + 30% dame.
  Cây: Wall → Eraser Cat · Leg → Macho Leg Cat · Macho (giờ chỉ 1 con) → Manic Mohawk Cat · Titan → Mythical Titan → Jamiera · Bahamut → Crazed Bahamut → Awakened Bahamut (anh gọi "beheblash"). Can Can không có (bản thân là dạng thật của Hip Hop Cat).
  Shop: chết = dấu X đỏ · còn sống + còn cấp = icon dạng kế + mũi tên xanh + giá 50% · max = chữ MAX. Hoạt cảnh mọi dạng dựng từ dữ liệu game (battlecatsinfo, renderer battlecats-animation-typescript).
- Sóng xung kích: anh xem bản vành trắng viền mực (Ver 753) → bảo dùng lại bản cũ (shader bóp méo + vành sáng mảnh) — "cái đấy đẹp".
- 💡 Ý tưởng nâng chất lượng Battle Cat (để bàn với anh, CHƯA làm): ① mỗi lần gọi mèo hiện thanh "cat food" + tiếng ví tiền kiểu game gốc (người chơi Battle Cats nhận ra ngay → comment) ·
  ② Cat God 2% quá hiếm cho video → khi quay lọc seed có Cat God, tiêu đề kiểu "2% chance" kích thảo luận ("có thật 2% không?") · ③ thêm Cat dạng tiến hoá (Titan Cat / Jamiera) khi đủ 3 lần gọi → cao trào cuối trận ·
  ④ lỗ thủng Cat God nuốt CẢ Battle Cat = cảnh "tự hại" rất dễ viral nếu đúng lúc sắp thắng → lọc seed chọn cảnh này.

- 🐉💜 (anh 06/12) AWAKENED BAHAMUT = đòn THẬT của game: lưới khung riêng `BTC_BAHAMUT_3A` (mode 2 của unit 25 dạng 2, 46 khung ×2 nhịp, scale 0.6, canh chân + trục theo khung bay) → `BTC_UP.bahamut[0].ak`, `_btcBahaATick`: đấm #1 (khung 7) + #2 (khung 21) 80 dame → gồng → NỔ TÍM khung 77 = 200 dame vùng R 2.4×size + hất 14 → gồng tới khung 91; phát ×1.25. Khung 38–43 (vụ nổ) không viền team. Bahamut THƯỜNG giữ combo lao 10 cú (anh: "con thường thì thôi"). Can Can Cat = True Form của Hip Hop Cat (unit 32) → không có dạng thức tỉnh.
- 🏓 (anh 06/12) Quân Battle Cat KHÔNG bám đuổi địch: ra sân phóng 1 lần về phía địch, sau đó chạy thẳng + nảy tường như meme thường, đánh xong nảy ngược (`_btcBounce`).
## 😼 Gigacat (tên cũ Gigachad Cat, anh đổi 26/11; key vẫn `gigachadcat`, 26/11/2026) — khối `GK_*` / `_gk*` trong js/game.js — việc dở: docs/notes/viec-do-26-11.md
- ⏱️ (anh 03/12) bê quật (suplex): bê lên → đập xuống 0.9s → 0.7s (nhấc 0.3 · giữ 0.15 · quật 0.25). Choáng vẫn 1s.
- 🔊 (anh 02/12) nhạc Gigachad `gk_theme` = bản cũ Ver 761 (0–5.2s myinstants, phát 1 lần sau khi hoá). Video Gigacat vs Ricardo dính bản quyền nhạc → anh bảo dùng bản cũ; ⚠️ bản cũ CÙNG bản thu với bản 15.1s (khớp 99.7%) nên có thể vẫn dính Content ID.
- 🔊 (anh 01/12 tối) meow THẮNG = tiếng meow ĐẦU TRẬN `gk_meow`, kêu ở `_koTimer===95` (sau khi chuông ding ding 1.4s dứt) — 'Deep meow' cũ kêu chồng chuông → anh nghe "trầm, kéo dài". Video Gigacat vs Ricardo seed 4 đã THAY TIẾNG (`render-match --redub`), không quay lại.
- ✅ (anh 01/12) TIẾNG: chỉ còn meow sóng âm lúc bị đánh ĐẦU TRẬN (trước khi hoá) + 1 meow lúc THẮNG — sau khi hoá KHÔNG còn tiếng meow nào (`_gkMeowBig` chỉ rung màn, vẫn rút 1 số ngẫu nhiên để seed giữ trận). Ném đá xong phải đợi 1.5s mới được bê (`GK_GRAB_AFTER_SLAB`; bê xong đợi 2s mới ném đá như cũ).
- ✅ (anh 30/11) dạng Giga ×1.76 (×1.6 to thêm 10%, `GK_GIGA_K`) · lúc hoá KHÔNG còn tiếng (bỏ `gk_meow_long`, vẫn rút 1 số ngẫu nhiên để seed cũ giữ nguyên trận) · Gigacat THẮNG → 1 tiếng `gk_meow_big` (meow trầm thường của nó) lúc kết trận.
  Sân Christmas đổi sàn xám → ĐEN THAN (xám chìm màu kem của Gigacat). Trận Gigacat vs Ricardo quay lại seed 16 (thắng còn 60 máu, video 26.4s) → Lô 29-11.
- ✅ (anh 29/11, Ver 786) ảnh dạng Gigachad CẮT tới đầu đùi (cao 520, giống Gigachad) · ném đá: cúi 0.35 / nhổ 0.3 / giữ 0.15 / bay 0.35s (~1.15s), đá BÁM theo địch, trúng thì ĐẨY LÙI · địch đứng sát thì KHÔNG nhổ sàn, chỗ nhổ không nằm dưới chân địch, đá còn bay thì KHÔNG bê địch · tiếng: lúc hoá chỉ 1 tiếng meow dài gốc (không đổi cao độ, không chồng meow sóng âm), sau đó meow cách nhau ≥6s · HARD CC cứng đơ (`_hardCC`). Sim: thắng Huh Cat 8/8, Gigachad 8/8, Doge 7/8.
- ✅ (anh 29/11, Ver 785) suplex = địch CẮM NGƯỢC ĐẦU: 1/3 thân phía đầu lún vào hố vỡ mặt sàn (nông, kiểu hố nhổ sàn; bỏ vết nứt), đá vụn phủ mép, ghim tại chỗ tới hết choáng 1s rồi bật lên lộn 1 vòng về tư thế cũ (`_gkStuck`). Ver 784: bê quật 250 · ném sàn 150 (Ver 783 thử 300/200) · hoá Gigachad khi còn 60% máu · bê quật và ném sàn là 2 CHIÊU RIÊNG, mỗi chiêu hồi 3s (không chung hồi). Sim 250/150: thắng Huh Cat 8/8, Gigachad 8/8, Doge 5/8 (đo Pop Cat vô hạn máu không hợp: không bao giờ tụt 60% nên không hoá).
- ⚠️ (anh 27/11) MÁU 1000 (anh: "1k máu thôi" — phiên Mac 26/11 tự nâng 2400 là SAI). Dame bê quật 400 / ném sàn 300, hồi 3s: thắng 5/24 (Doge 2/6 · Gigachad 3/6 · Cheems 0/6 · Ricardo 0/6). Thử 520/400 → 8/24 (chỉ thắng Gigachad); hồi 2s không đỡ. Cần anh quyết hướng cân.
- Ảnh mèo = ảnh anh gửi (157px) → GPT vẽ lại phông xanh. Dạng khổng lồ: GPT vẽ 5 DÁNG thân Gigachad khổng lồ (đen trắng, cùng tấm → cùng tỉ lệ), nhuộm màu lông kem,
  ĐẦU MÈO MEME GỐC ghép bằng code (mặt nạ bầu dục + cổ mờ dần + bóng dưới cằm, dáng suplex xoay đầu quanh cằm). Anh chê bản GPT vẽ cả thân + đầu ("không tự nhiên, AI").
- Tiếng: gk_meow (DEEP MEOW!!!) sóng âm · gk_meow_big (Deep meow 2) trước chiêu · gk_meow_long (cat has a crazy deep meow, rate 0.82) lúc hoá.
- Sóng âm = 3 vòng gợn HÌNH SIN màu kem (riêng, không dùng shader chung). Hố nhổ sàn chỉ lộ LỚP LÕI (màu đá của sân đang chơi) — sàn 3 lớp: mặt · lõi · trời.

## 🐕🦊 Bibilabu — LÀM LẠI 27/11 (anh): Hợp đồng Quỷ Cáo kiểu Aki (Chainsaw Man) — khối `BB_*` / `_bb*` trong js/game.js (ngay trước khối Battle Cat)
- Còn DAO: chém 60 / 1s (vệt dao phay vẽ code, bỏ 'Sonic Wind Slash'). Còn KHIÊN: 25% chặn (`_bbBlock` đầu takeDamage): ẢNH GỐC nghiêng ngửa lên + KHIÊN TO VFX code (viền vàng, sao giữa) + tia lửa + `bb_keng` + giật lùi.
  ⛔ Anh bỏ ảnh GPT "giơ khiên" (mặt méo, lỗi AI) → giơ khiên = nghiêng ảnh gốc + khiên VFX (anh dặn).
- Mỗi 5s: đứng yên, tay dấu cáo (`BB_HAND`) vẽ vòng cam quanh địch thành lỗ, 0.5s hô KON (`bb_kon` = giọng Aki trên myinstants) + trả giá:
  (anh đổi 28/11) KHÔNG hiến dao nữa (giữ dao cả trận, chém hạ 60 → 45 cho cân): lần nào cũng hiến MIẾNG THỊT (khoét `_biteHoles` ở LƯNG — đặt ở mặt trông như kính bơi) + 50 máu; CHỈ chiêu cuối (nuốt chửng) mới hiến KHIÊN. Lần 1–2 = CHÂN Doge (`BB_PAW`) giáng xuống, từ lần 3 = ĐẦU Doge (`BB_HEAD`) lao từ sau Bibilabu HÚC. Mỗi đòn 200.
  🔊 (anh 28/11 "không thấy nó nói bibilabu nữa") tiếng `bibilabu_sound` giờ phát ở MỐC CỐ ĐỊNH: còn 2s tới lần gọi KON (~3.4s sau KON trước, 2.5s trước KON sau; lần đầu ở giây 0.5) → không đè chữ KON (trước phát ngẫu nhiên 5–10s nên hay trùng / bị át).
  Địch < 200 máu lúc gọi → `BB_HEAD_OPEN` há mõm trồi lên từ lỗ (vẽ DƯỚI địch → địch nằm giữa hàm), 0.5s ngậm (`BB_HEAD` vẽ TRÊN) → `_susEject` + `_fellAway` (biến mất êm), chữ GULP.
- Ảnh: GPT vẽ (ref ảnh gốc) mất khiên / mất cả dao khiên / chém mất khiên — DÙNG CHUNG khung cắt với ảnh gốc (`_bbFrame` gán `_crop` của avatar gốc) → đổi ảnh không nhảy cỡ.
  Doge Quỷ Cáo (đầu húc / đầu há mõm / chân) GPT vẽ từ ảnh Doge gốc của game: giữ mặt liếc đểu, mõm dài kiểu cáo, cổ tan khói (khói ám xanh đã đổi sang xám).
- Số em tự đặt: hồi chém 1s, đẩy lùi chém 3, gọi lần đầu 2.5s, chặn 0.4s. Đo kiểu mới (Popcat, cả 2 bất tử, 25s): TB 1190 dame. 28/11 (giữ dao, chém 45): TB 1190 dame, thắng Huh Cat 6/10.
- Ảnh duyệt: out/review/bibilabu/ (sign, paw, slash, head, block, flesh, swallow1, swallow2).
- (anh 28/11) ĐẦU Doge (húc + há mõm + ngậm) to thêm 25%: `BB_HEAD_SC=1.25` — chỉ phần NHÌN, vùng trúng giữ nguyên; miệng vẫn neo đúng chỗ địch.

## 🥋 Bruce Lee Cat (`bruceleecat`, 27/11/2026) — khối `KF_*` / `_kf*` trong js/game.js (ngay trước khối Bibilabu) — anh gửi clip TikTok @igreenscreenthings/video/7634326359820586270
- ✅ (anh 01/12) Combo +25 / cú (`KF_STEP`, anh chốt 01/12 sau khi thử 30 / 20) · ⚠️ meme NHẠC (Guitar, Bruce Lee clip) KHÔNG lọc seed bằng sim.js (không có tiếng → Guitar không bắn nốt, ra trận khác hẳn) — dùng render-match --sim · BỊ KHỐNG CHẾ (choáng / hard CC / bị bê) = ĐỨNG YÊN: khoá 1 khung clip + tạm dừng tiếng clip, không đấm, hết khống chế chạy tiếp (`_kfCCCheck`, gọi ở đầu `_updateCore` vì nhánh choáng thoát sớm).
- Clip phông xanh sẵn (1080×1920, 7.75s) → tách xanh bằng numpy (không cần rembg), 15fps = 116 khung `assets/img/bruceleecat/KF_V_001..116.webp` (cắt chung 1 hộp, cao 420,
  mép dưới clip cắt ngang thân → MỜ DẦN 9% cuối khung). Tiếng = nguyên tiếng clip `kf_clip` (hô kiểu Bruce Lee), phát khớp khung như Azel (lặp, có máy canh tắt tiếng).
- Đòn: 7 cú / vòng clip ở giây `KF_HITS` [0.33,1.33,1.73,2.40,3.07,4.50,4.97] (đo khung tay vươn ra + tiếng hô). Mỗi cú: địch trong 3× tầm → cả thân LAO tới
  (dời thẳng vị trí 22px/tick, tối đa 10 tick, chạy ở `_kfWorldTick` vì doAbility không gọi đều mỗi tick; vận tốc bị moveLogic ghì nên không dùng vx/vy) → chạm = trúng.
  COMBO: cú thứ n trúng trong vòng = 22 + 13×(số cú đã trúng) · cú cuối vòng WATAAA! (khựng 8, hất 16). Gồng cuối clip (5.3→7.7s) đứng yên + hồi 3×60.
- VFX riêng tông VÀNG–ĐEN (bộ đồ Game of Death): sao nổ răng cưa vàng viền đen + vạch lực theo hướng đấm, số combo x2/x3… cú cuối "N HIT COMBO", vệt lao người vàng viền đen, khí vàng bốc lên lúc gồng.
- Đo kiểu mới (Popcat, 2 bên bất tử, 25s): TB 1157 dame. Huh Cat 2/4. ⚠️ KF_VIS (phóng khung clip) = 1.2 — để 2.05 mèo to gấp 3 meme khác.
- Ảnh duyệt: out/review/bruceleecat/.
- 🎮 (anh 01/12 tối) BỎ HẾT hiệu ứng mực đen ("khó nhìn", "không cho vết đen bám trên Bruce Lee"): vệt mực bám nắm đấm, vệt quét, tia mực, vòng ensō cú cuối, khói mực lúc gồng.
  Thay bằng HIT SPARK kiểu TEKKEN chỉ khi TRÚNG, ở chỗ va chạm (`_kfTekkenHit`, kfFx k:'tk'): loé tâm trắng→xanh + tia nhọn + vòng sóng + tia lửa theo hướng đấm, ~0.2s; cú cuối vàng cam to hơn.
  Code mực cũ (`_kfTrailDraw/_kfSwooshDraw/_kfSparkDraw`) để lại để học. Video Bruce Lee vs Electric Guitar Cat seed 12 (`--song electricguitarcat=guitar_yousayrun`) quay lại 01/12 tối: Bruce thắng còn 34. Ảnh: out/review/bruceleecat-tekken/.
- 🧊 (anh 09/12 "nâng cấp bruce lee effect cho đẹp với blender") HIT SPARK giờ là SHEET BLENDER: `tools/blender/hit_spark.py` (gai nhọn 3D toả theo phối cảnh + vòng sóng elip vuông góc hướng đấm + tia lửa motion blur, EEVEE nền đen) → `tools/blender/fx_sheet.py` (glow + ghép sheet) → `assets/img/bruceleecat/KF_HIT3D.webp` (xanh trắng 10 khung) / `KF_FIN3D.webp` (WATAAA vàng cam 13 khung); vẽ cộng sáng, xoay theo góc đấm (`KF_HS`, `_kfTekkenHit`; bản code cũ = `_kfTekkenHitCode` dự phòng). Dựng lại: `blender.js hit_spark -- --out <thư mục> --name kf_hit --pal blue` · `--name kf_fin --pal gold --frames 13 --px 384`.
- ⚡ (anh 09/12 "t cần effect bám vào đòn tấn công của nó, kiểu đánh ra vệt") VỆT ĐÒN SÁNG: mỗi cú (trúng lẫn hụt) 1 CUNG SÁNG quét quanh thân về phía địch (`_kfStreakDraw`, kfFx k:'sl', đẩy ở `_kfStrike`), bám thân khi lao, đầu vệt chạm hit spark; jab / móc đổi bên theo combo; 3 lớp cộng sáng xanh → lõi trắng, cú cuối vàng cam dày hơn. KHÔNG mực đen. (Vệt theo đường nắm đấm thật quá ngắn — tay trong clip chỉ nhích vài px — nên dùng cung quét.)
- 🧪 (anh 09/12 "làm thử" 3 đề xuất) ① TÀN ẢNH mỗi cú lao đấm: bóng CHÍNH HÌNH Bruce (khung clip lúc đó) vàng phát sáng / đen xen kẽ, trôi lùi ngược hướng đấm, mờ dần 2 mép bị khung video cắt (`_kfGhostPush/_kfGhostDraw`, kfGhosts) · ② CÔN NHỊ KHÚC cú WATAAA (vẽ code: 2 khúc đen đai vàng + xích, quất 1 vòng 9 tick, vệt = bóng khúc côn cộng sáng; `_kfNunDraw`, kfFx k:'nun') · ③ "BE WATER" lúc GỒNG HỒI MÁU: dòng nước xoắn Blender `tools/blender/kf_water.py --half back|front` → `KF_WATER_back/front.webp` (nửa sau dưới meme, nửa trước đè lên), mỗi nhịp hồi nước dâng (`_kfWaterDraw`). Chờ anh duyệt.
- 💥 (anh 01/12 tối, MỌI meme) trúng đòn = NHẤP NHÁY ĐỎ nhanh (`_hitFl`, `_hitRedDraw` — 1 canvas nháp dùng chung) + nảy JELLY nhẹ ~5% (thay rung mạnh cũ). Bỏ qua DOT / dame < 8; khống chế cứng không nảy.

## 🦉 Meowl (Ver 787, anh 29/11)
- Ảnh = ảnh GỐC trên mạng (mèo đầu cú trên khúc gỗ, nền cỏ), tách nền rembg BiRefNet (CPU) — KHÔNG vẽ GPT (anh dặn: ưu tiên ảnh nguyên bản, GPT chỉ hỗ trợ).
- Tiếng: `owl_newsoul` (myinstants "meowl", New Soul tăng tốc, đoạn 0.7–4.9s) · `owl_hoot` · `owl_flap`. Khối code `MWL_*` / `_mwl*`.
- VFX RIÊNG = LÔNG VŨ (anh bắt lỗi: tia nắng / loé sáng nhiều meme đã có; khuông nhạc là của Violin Bumblebee): lông bay, lông tơ rơi như tuyết, lông DÍNH dần lên địch lúc hát rồi bung ra, dấu chân cú chữ X.
- ✅ (anh 01/12) Lúc hát: lông vũ BAY TỚI từ khắp nơi (cả ngoài khung, góc vàng + lệch → trông ngẫu nhiên), cuống lao trước, CẮM vào mép thân địch (phần lông chĩa ra ngoài, rung bật lúc cắm), dày dần tới 44 chiếc (~52 chiếc / 4.2s), hết bài BUNG ra theo hướng cắm. Không bay tới từ phía Meowl (khỏi xuyên qua ảnh Meowl). Trước đây lông hiện sẵn trong lòng ảnh địch (anh chê). Toàn bộ băm theo tick, không đụng seed.
- (anh 01/12) cú vồ 90 (trước 120). Số tự đặt: cú vồ / 1.9s tầm 300 · New Soul giây 7 hoặc 60% máu rồi mỗi 15s, 4.2s, 45 dame / 0.5s, hồi 30 / nhịp · ngẩn ngơ = HARD CC (`_hardCC`). Sim: 1260 dame/25s, thắng Huh Cat 8/8, Gigachad 4/8, Doge 0/8.
- Info chọn: "Came to this strange world. Brought talons." (nháp khác: "It's a new soul. Same old claws." · "Nine lives, zero neck limits." · "Half cat, half owl, fully confused.")

## 🥋 Bruce Lee Cat — VFX làm lại (Ver 788, anh 29/11: "trông trẻ con, đơn giản quá… muốn anime")
- Bỏ sao nổ răng cưa vàng / chữ combo pixel / quầng sáng vàng. Thay bằng phong cách MỰC TÀU (thuỷ mặc): `_kfBrushPath` (nét bút lông: chấm đậm đầu → thon đuôi, xơ bút khô), nét vàng mảnh lệch sau nét mực,
  mực bắn theo hướng đấm, combo = con dấu triện đỏ (`_kfSeal`, số + 連 / 連擊), cú cuối = vòng ENSŌ bút lông, gồng hồi máu = 2 dải mực đen–vàng xoắn lên + vũng mực loang dưới chân, lao người = vệt bút khô.

## 📖 Summoner Cat (Ver 792, anh 29/11) — tách từ Holy Cat (Holy Cat giữ nguyên, anh sẽ rework sau)
- ✅ (anh 01/12) Gọi mỗi 9s (`SMN_CD`), lần đầu giây 3 · quân triệu hồi chết → lần gọi kế sớm 2s (`SMN_LOST_CUT`, cả Titan / Bahamut) · quân chết HOÁ VỤN từ chính ảnh (hạt mang màu ảnh, rã từ đầu xuống chân) rồi xoáy bay HÚT VỀ cuốn sách, sách sáng lên (`_smnDust` / `_smnDrawDust`, băm theo hạt).
- Ảnh: ảnh anh gửi (mèo Xiêm đứng cầm sách) → GPT vẽ lại phông xanh (bỏ 2 con mèo thừa) → gkey. Khối code `SMN_*` / `_smn*`.
- Mỗi 6s (lần đầu giây 3): sách sáng + chữ cổ bay → vòng ma thuật (tím + ngọc, chữ cổ xoay, sao 6 cánh xoay ngược; to theo cỡ meme) → meme phe tốt trong Lore chui lên = MEME THẬT (Fighter ở ô phụ 40+, `_slotCharOverride`, ảnh nạp sẵn trong loadAvatars) 200 máu, tối đa 3, chủ chết thì tan.
  Pool `SMN_POOL` (15 con) = GOOD của phim Lore BỎ các con hiệu ứng toàn sân (nhạc nền chung, domain Stalin, mặt trời LeSunshine, big bang Bread Cat, khí độc Adolf, Gigachad khổng lồ, Duolingo…).
- ⛔ (03/12) ĐÃ BỎ — chuyển sang Battle Cat: 5%: Titan Cat (bò lên: 2 bàn tay cắt từ ảnh gốc bám mép vòng rồi kéo thân lên; dậm 80 vùng + hất lùi / 2.4s) hoặc Bahamut Cat (vọt lên kèm bóng mờ; lao + 6 cú × 22 / 1.8s), 400 máu, to — chạy trong hệ `btcCats` (ảnh từ wiki Battle Cats).
- ⚠️ Sửa kèm: luật 1vs1 "có con chết thì khoá dame" bỏ qua quân triệu hồi (`!f._smnOwner`); sim-inject cũng không dừng khi quân triệu hồi chết. `window.__smnForce='titan'|'bahamut'` = công tắc thử.
- Sim: thắng Huh Cat 6/6 (trận dài 30–46s), Gigachad 2/6, Doge 0/6.

## ❌ ĐÃ GỠ 04/12 (anh: nhân vật Disney, sợ bị đánh bản quyền — chỉ dùng meme đại trà) — Perry the Platypus (`perry`, anh 02/12). Code còn trong git (Ver 840–868) nếu cần xem lại — khối `PR_*` / `_pr*` trong js/game.js (ngay sau khối Meowl)
- DẠNG THÚ: đi như meme thường, sát địch thì rướn mỏ CẮN 42 (hồi 0.7s, giật lùi nhẹ, VFX 2 hàm răng sập) · cứ 3.2s KÊU 3 tiếng (`pr_chatter`), mỗi tiếng hồi 25 + rung người + 3 vạch rung cạnh đầu.
- Ở dạng thú đủ 2s → nhạc hiệu (`pr_theme`) nổi lên, vẫn cắn tiếp → tới chữ "Agent P" (`PR_AGENT_AT`, đang tạm 2.6s tính từ đầu file nhạc) → BIẾN HÌNH: bật lên xoay 1 vòng, đèn rọi từ trên + viền tối khép quanh nó (chỉ quanh nó, không che thanh máu). Đang bị khống chế thì chờ hết mới biến.
- DẠNG AGENT P: ① KARATE mỗi 1.3s (tầm 300): lao (vệt tốc độ) → chặt 35 · chặt 35 · đá bay 70 hất văng (gai cam) · ② MÓC CÂU mỗi 3.5s (tầm 110–430; địch sát người thì dùng khi karate đang hồi): bắn móc 3 ngạnh, giật địch về sát người (KHỐNG CHẾ CỨNG `_prHooked`, đã thêm vào `_hardCC`, đã chụp 2 khung: đứng hình đúng) → quay người QUẬT ĐUÔI 90 + choáng 0.5s.
- Máu tụt QUA mốc 500 lúc đang là Agent P → về thú (đèn chập chờn tắt), lại chờ 2s nghe nhạc hiệu rồi biến lại. Hồi máu ở dạng thú lên trên 500 rồi tụt lại → về thú tiếp.
- Số liệu Claude TỰ ĐẶT (anh chưa cho) — chỉnh ở dòng hằng số `PR_*`. Thử bằng render-match --sim với Huh Cat: thua 8/8 nhưng SÁT (Huh Cat còn 93–274), Perry gây ~750–900 dame / ~22s.
- ✅ (04/12) ẢNH: dùng ảnh anh để ở D:	ools	mpperry (02/12) — avatar = thú mỏ vịt bò 4 chân (images.png, lật quay PHẢI) · Agent P = images.jpg đứng đội mũ (`assets/img/perry/PR_AGENT.webp`, `PR_AG_IMG`, đổi ảnh khi `_prAgent`). Tách nền bằng tô loang từ mép (viền đen kín). Clip phông xanh FlipaClip cùng thư mục: câm, không dùng.
- ✅ (04/12) TIẾNG anh gửi: `pr_theme` = nhạc vào hang Agent P từ TikTok @sporty_spawn 7659361818669894925 (cảnh 2, đoạn 9.22–12.85s; dò chữ bằng faster-whisper D:	oolswhisper-venv: "Agent" 11.76s, phách "P!" 12.32s) → `PR_AGENT_AT` 3.10s, biến hình đúng tiếng "P!" · `pr_chatter` = YouTube rVN0TTrDmGg "Perry The Platypus Growl" đoạn 0.15–0.75s (nén + limiter, -17.5 LUFS).
  (cũ, đã xong 04/12) 2 TIẾNG — `pr_theme` (đoạn nhạc hiệu, CẮT KẾT THÚC NGAY SAU chữ "Agent P" để lean) + `pr_chatter` (3 tiếng kêu); có file → khai `AUDIO_SAMPLES` + `js/asset-groups.js` + chỉnh `PR_AGENT_AT` cho khớp đúng chữ "Agent P".
- Tiếng đòn dùng tiếng chung: `lc_chomp` (cắn), `se_step_in` / `se_punch_high` / `se_kick` / `se_swing_kick` (karate), `se_whoosh_fast` / `se_impact_stop` / `se_punch_heavy` (móc câu).

## ⛏️ Steve (Minecraft) (`steve`, anh 03–04/12) — khối `STV_*` / `_stv*` trong js/game.js (ngay trước `const _gkH=`)
- Ảnh: dựng 3D bằng three.js từ TEXTURE GỐC Minecraft 1.20.4 (skin Steve, kiếm / rìu / que / bật lửa / táo vàng / xô dung nham / cung / ngọc Ender, giáp `diamond_layer_1/2`, khiên `shield_base_nopattern`, Iron Golem) — không vẽ lại.
  Khung `assets/img/steve/STV_<TƯ THẾ>[_<ĐỒ>]`, giáp `STV_A_*`, khiên lớp riêng `STV_SH_*` (vẽ DƯỚI thân), Golem `STV_GOLEM_*`, Chicken Jockey mượn ảnh của windguy (`WG_JOCKEY_IMGS`, boot.js DEPS).
  Bộ dựng lại ở `D:\tools\tmp\steve\` (steve.html + shot.js) — xoá sau khi anh duyệt.
- Cơ chế: tay không đấm, cứ 3 đòn thì 1 cú NHẢY CHÍ MẠNG ×1.5 · đào sàn (hoặc đào tường nếu đang chạm tường — chỉ mất hình, vẫn nảy) đào 0.5s, hồi 2s (anh 04/12), hố liền lại sau ~0.7s, ra 1 khối — 25% ra 2 khối 1 lúc (thừa khối thứ 4 thì giữ cho lượt chế sau). Steve đi lại như meme thường (không tự đuổi địch, không lao vào — anh 05/12)
  (gỗ 35 · đá 30 · sắt 18 · vàng 12 · kim cương 5) · đủ 3 khối → bảng chế tạo hiện 3 khối + đồ ra (`_stvRecipe`):
  | Khối | Ra |
  |---|---|
  | 3 gỗ | Que (3 đòn yếu rồi gãy) |
  | 2 gỗ + 1 khối | Kiếm 4 cấp (giữ cấp cao nhất) |
  | 1 gỗ + 2 khối giống nhau | Rìu 4 cấp — không gãy, mạnh hơn kiếm, BỔ CHOÁNG mỗi 4s |
  | gỗ+đá+sắt | Bật lửa — cháy 3s |
  | gỗ+đá+vàng | Cung — 3 mũi tên |
  | gỗ+đá+kim cương | Ngọc Ender — địch bị dịch chuyển lên trời, rơi xuống choáng, nằm ngang 1s (`_pdSprawl`) |
  | gỗ + 2 khối khác nhau trong sắt/vàng/kc | Khiên tay trái cả trận, giảm dame 15/25/35% theo cấp |
  | 3 đá | Chicken Jockey (có máu, lao nhanh) |
  | đá+sắt (2 đá 1 sắt / 1 đá 2 sắt) | Đe rơi (110 + choáng) |
  | 3 sắt | Iron Golem (450 máu, đánh tới hết trận, chiêu tung lên trời mỗi 5s) |
  | 2 sắt + vàng/kc | Xô dung nham (vũng cháy 3s) |
  | 3 vàng | Táo vàng (+180 máu) |
  | 3 kim cương | Full giáp kim cương (−30% dame) + kiếm kim cương |
  | sắt+vàng+kc | Đèn hiệu (6s: dame ×1.35, đánh nhanh hơn) |
  | còn lại | Ném 3 khối |
- (anh 05/12) BỎ LAO VÀO: chỉ đánh / bổ choáng khi địch trong tầm tay (`STV_MELEE` 50, bổ `STV_CHOP_RANGE` 40), không vọt tới. Rìu trước bị cầm NGƯỢC (lưỡi quay ra sau) → đã lật đầu rìu qua trục cán trên 40 khung `STV_[A_]<tư thế>_<cấp>_AXE` (dùng khung QUE cùng tư thế lấy trục, khung tay không làm nền) + lớp khiên `STV_SH_*_AXE` = hợp mọi bản khiên của tư thế.
- Số Claude TỰ ĐẶT (báo anh): `STV_DMG` (05/12 bù bỏ lao vào) tay 72 · que 56 · kiếm 96/112/122/144 · rìu 122/144/158/188 · bổ ×1.4 choáng 0.6s · Jockey 200 máu 26 dame/0.6s · Golem 38 dame/1.1s, tung 90.
  Đo cân (popcat vô hạn máu, 04/12): đi lại như meme + dame cũ = ~690 · chỉ tăng dame = vẫn ~650 (chỉ 7 đòn trúng / 25s) · thêm vọt tới chém = 897–956 (10–13 đòn trúng). Gặp Maxwell bản trước thua 10/10 — chưa thử lại bản này.
- Tiếng: tiếng SFX Minecraft ngắn (`stv_*`) + câu "I… am Steve" / "FLINT AND STEEL!" / "CHICKEN JOCKEY!" của phim A Minecraft Movie (viral). Không dùng nhạc C418.
- Ý tưởng điểm nhấn (bàn với anh): trận nào Steve ra 3 kim cương (5%³ hiếm) → khoảnh khắc "full diamond" là điểm nhấn tự nhiên; lọc seed có craft hiếm (giáp / Golem / Ender).

## 🛡️ Shield Cat (`shieldcat`, anh 06/12, phương án A) — khối `SHC_*` / `_shc*` trong js/game.js (ngay trước `function _hardCC`)
- 🛡️🛡️ (anh 06/12 tối) SHIELD ARMY = 2 HÀNG xếp khít không đè (hàng trước dàn đều cách ≥1 thân, hàng sau so le vào khe; số con tự tính theo chiều cao sân, tối đa 5+4), cả đội hiện + hét CÙNG LÚC, con nào cũng phát chữ A (thưa). Lúc hét: dấu gân tức 💢 đỏ nhịp đập ở góc đầu địch đang bị lôi (khiêu khích).
- 🧲 (anh 06/12 tối, THAY số cũ bên dưới) Hét hồi 2.5s · đang hét KÉO mọi địch về dần (`SHC_PULL`, mạnh dần 0.35s) + 10 dame/s (`SHC_SCR_DPS`) · HÉT TRỌN tiếng rồi mới đánh (anh dặn): địch đã bị kéo sát → ĐẬP KHIÊN tại chỗ, văng mạnh (KB 16), văng trúng tường ăn thêm 60 (`SHC_WALL_DMG`, `_shcFly`) · hét xong địch còn xa → lao 1 lần NGẮN ≤90 (`SHC_BASH_DIST`) · đánh thường chỉ chạm cận chiến (bỏ lướt). Tiếng gào ×2.2 (`_LOUD`) vì bị chìm. Đo vs Popcat bất tử: ~1060 dame / 25s.
- Nguồn: short youtube.com/shorts/_G0BY9BBwgc. Khung `assets/img/shieldcat/SC_SHEET.webp` (8×4, 30 khung từ video, tách nền): 0 đứng ngơ · 1–4 giơ kiếm · 5–27 gào vung kiếm · 28–29 hạ. Tiếng: 3 đoạn gào gốc `shc_scream_long/med/short` (2.09 / 1.11 / 0.55s).
- Số em tự đặt: đâm kiếm lướt tới 40 / 0.55s · gào mỗi 4s (bốc đoạn 30/40/30%), đang gào khiên chặn MỌI dame (cả cháy/độc, nhưng chỉ đòn thật mới +1 kiếm, tối đa 10) · HÚC KHIÊN 60/80/100 theo đoạn gào +30 mỗi kiếm, văng + choáng 0.3s.
  SHIELD ARMY (<30% máu, 1 lần): 5 bản sao cột ở mép sân sau lưng, gào đoạn vừa ×3 lớp tiếng 1.1s → càn ngang hết sân 0.8s: 150 + văng + choáng 0.6s, rồi con thật húc tiếp.
- Đo cân bằng (10 trận vs Popcat bất tử): ~1050–1200 dame / 25s sau khi chỉnh. VFX riêng: chữ "A" bay từ miệng (gào dài = dày + to hơn) · khiên bát giác in lên điểm húc · kiếm đỏ nhỏ dưới chân = số đòn đã chặn.
- 💡 Ý tưởng nâng chất (bàn với anh, CHƯA làm): đấu với meme đánh nhiều đòn nhỏ (Bongo, Steve) → khiên ăn 10 kiếm rồi húc 400 = khoảnh khắc lật kèo · Shield Army gặp Battle Cat (cũng gọi quân) = 2 đội quân đụng nhau.

## 📺 Normal Larry (`normallarry`, anh 07/12; tối 07/12 anh đổi tên từ "Larry - The Normal One" → "Normal Larry - Kindest One in the Multiverse", biệt hiệu hiện dòng nhỏ dưới tên) — khối `NL_*` / `_nl*` trong js/game.js (ngay trước khối Gigacat)
- Tạo hình = Larry trong phim Larry TV: áo choàng ngủ trùm mũ, 1 tay ôm bỏng ngô, 1 tay cầm điều khiển. Ảnh `assets/avatars/normallarry/avatarUrl.webp` = ẢNH GỐC `assets/img/larrytv/LTV_LARRY_HOOD_CUT.webp` ghép hộp bỏng ngô (trái) + điều khiển (phải) của phim — anh 07/12: KHÔNG dùng AI vẽ lại meme, trừ meme không có ảnh gốc. (anh 07/12) Đi lại như meme thường.
- ĐÁNH THƯỜNG VOL+ (anh chốt): mỗi 1.2s (`NL_VOL_T`) bấm 1 nút → (anh 07/12: bỏ chấm đỏ → bỏ tia bắn từ điều khiển ("toả ra") → bỏ khung màn TV tuyết ("ố dề"); chốt "kiểu signal, làm đơn giản thôi") SÓNG TÍN HIỆU ))): 3 vạch cung phẳng ±28° màu nấc (xanh / vàng / đỏ), viền tối mỏng, toả từ người Larry về phía địch, cung đầu chạm (0.2s) là trúng (`_nlSigDraw`). Chữ VOLUME ×66 / VOLUME |||| MAX hiện ở dòng đầu băng mép dưới (không nổi trên đầu địch — đè tên tiêu đề), thanh âm lượng 6 nút DƯỚI CHÂN địch. Nấc 1: 6/nút → đủ 6 nút sang nấc 2: 66/nút → đủ 6 nút sang nấc 3: 666/nút (MAX VOLUME, hất văng, giữ ở 666).
- ĐIỀU KHIỂN 4s/lần (`NL_REM_T`), xoay vòng: CH02 PAUSE (địch đứng hình 2s, `_hardCC`, meme địch phủ nhiễu nhẹ + vạch dò băng `_nlPauseNoise` — anh 07/12) → CH03 VS (Larry hoá 1 meme 5s — anh 17/12: 4s → 5s, `NL_VS_T`, HUD tiêu đề trên sân đổi thành "<meme> ⚔ <địch>" bằng tên tạm ở `_slotCharOverride`) → CH04 REWIND (anh 07/12: TUA NGƯỢC THẬT, đúng tốc độ thật, không tua nhanh — mỗi nhịp chụp CẢ SÂN `_nlRewRec` (meme + đạn + quân triệu hồi + vật thể skill trong `_nlRewArrs`), tua = phát ngược từng bản chụp 1 nhịp/1 nhịp `_nlRewPlay` → 3s tua mất đúng 3s: 2 con đi lùi, đạn bay ngược về chủ, quân vừa gọi chui lại, hồi chiêu / stack / buff (cả của địch) + máu Larry về mốc 3s trước — (anh 07/12 tối) MÁU MEME ĐỊCH GIỮ NGUYÊN (`nlRew.keep`, đặt lại hp + _hpTrail mỗi nhịp tua); tua chạy ×1.3 (`NL_REW_SPD`, 3s lùi ≈ 2.3s, tiếng tua băng nhanh theo). (anh 07/12 tối) REWIND CHỈ 1 LẦN / trận, từ lần bấm THỨ 3: lần bấm ≥3 đầu tiên có ≥80% lịch sử 3s (`N.rewUsed`, `N.np`) — vừa hết VS lịch sử rỗng nên thường rơi vào lần bấm sau VS; các lần khác xoay PAUSE → VS → MUTE. Lúc tua thế giới không chạy nhịp → hẹn giờ bấm điều khiển + VOL+ của Larry đứng yên (đã đo: rem / volCD giữ nguyên suốt lúc tua, tua xong chạy tiếp). Giữ nguyên: VOL+ + hẹn giờ điều khiển của Larry, hạt / chữ bay. (anh 07/12 tối, ảnh mẫu băng VHS) lúc tua: 1 lớp tối MỎNG + hạt nhiễu + vạch dò băng phủ MẶT SÀN, chữ to ◀◀ REWIND giữa sàn (`_nlRewFloor`, lớp sàn dưới meme → 2 con đi lùi đè lên chữ); không còn sọc nhiễu / dòng OSD trên màn lúc tua; tiếng tua băng `nl_rew_tape`) → CH05 MUTE (địch 3s chỉ đi lại, không chiêu nào chạy; cả sân im 0.5s). Mỗi lần bấm: tiếng bấm + chữ OSD xanh góc trái. (anh 07/12) Chớp màn TV (co vạch → bung + nhiễu) CHỈ dùng cho biến thân + lúc về Larry.
- Hoá meme (anh 07/12: thêm nhiều con — CHỈ con đánh được ngay trong 5s, không buff / hồi máu lên Larry, không gọi quân / để vật thể lại sân, không cơ chế cần thời gian). Bể 19 con `NL_POOL` (6 con cũ + popcat, beluga, grumpycat, yellingwomen, capybara, drivercat, smartguy, slapcat, mlemcat, berserkcat, alottadameguy, doorbellchud, cornelius); con đã loại + lý do ghi ngay trên `NL_POOL`. Đầu trận Larry bốc sẵn 2 con (`_nlPick`, theo random của trận → cùng seed cùng con) và CHỈ nạp ảnh + tiếng 2 con đó (`_loadSlotImgs` tách từ loadAvatars) — KHÔNG để loadAvatars chờ ảnh cả bể (chế độ nhẹ hoãn ảnh nhóm chưa nạp → trận không vào; bản web vào trận chậm). Nạp sẵn stack: Scream Cat `_scMax` 150 · Ricardo 150 dame · Cheems 15 stack · Gigachad 15 stack (+2%/stack) · Boxing Cat dame tích 150 · Bruce Lee Cat (không buff). Boxing do Larry hoá KHÔNG né (anh 07/12, điều kiện `!f._nlHost` trong khối né của Boxing). Máu dùng chung với Larry; hết máu lúc đang hoá → về Larry rồi tắt TV.
- 🫠 (anh 16/12) BIẾN THÂN MỚI — thay kênh CH03 VS: KHÔNG chuyển kênh (bỏ chớp màn TV + chữ CH 03 VS), bấm nút là Larry BẸO HÌNH BẸO DẠNG rồi NẶN thành meme trong 1.5s (`_nlMorphFrame`:
  ảnh cắt 96 dải ngang lượn sóng + phình xẹp, giữa chừng phủ mực đen thành 1 khối rồi hình mới nặn ra, loé trắng lúc xong; giọt mực văng; tên HUD xáo chữ → tên mới `_nlScramble`, đổi mỗi 5 nhịp).
  Đánh 5s rồi bẹo → nặn lại thành Larry 0.8s (hết địch thì về ngay để kết trận). Đang bẹo: Larry đứng yên; bị khống chế cứng thì đứng hình. Tiếng: `nl_morph` (myinstants 'Morph') · `nl_unmorph` ('Morph forwards') · `nl_pop` ('Slime Rancher Slime Despawn').
  Bể = MỌI MEME MÀU ĐEN trừ Evil Larry (đo độ tối ảnh avatar + soát mắt): Mlem · Morse Code · Spider · Clapping · Scared Dog · Vampire · Friend · Giant Friend · Maxwell.
  Lúc do Larry hoá: Vampire không hoá Dơi Khổng Lồ · Giant Friend gầm ngay (0.6s), không tụ bom · Maxwell không ra sổ Death Note / Excalibur · hoá về thì dọn 2 con ma Scared Dog + chuỗi bóng đêm Friend (`_nlCleanup`).
  Friend (cắn hồi 50) / Giant Friend (gầm hồi máu) / Vampire (hút máu) / Spider vẫn hồi máu cho Larry theo chiêu gốc. Thử 6 trận vs Huh Cat: Larry thắng 5/6, không lỗi.
- THUA (anh chốt): không vỡ — ghim 1 máu, mọi meme đứng hình, điều khiển to (ảnh LTV_REMOTE của phim) trồi lên bấm nút nguồn → khung co thành vạch → chấm → đen hẳn tới hết trận, cả sân im.
- Tiếng: ltv_click / ltv_static / ltv_beep (có sẵn từ phim Larry TV) · nl_vol (bíp 0.12s, cao dần theo nút) · nl_rew_tape (myinstants "rewind-eff", tiếng tua băng VHS rít đều 2.77s, phát chậm ×0.92 cho khớp 3s tua — thay nl_rewind dj 07/12) · nl_off (myinstants tvturnoff-deltarune) · nl_max (myinstants crt-tv-roars).
- Số em tự đặt: PAUSE 2s · MUTE 3s (im cả sân 0.5s) · REWIND lùi 3s · VS thứ tự lần bấm 2 (để cú 666 rơi ~20–22s) · (bản trượt né cũ: meme cận chiến không với tới, thắng 1000/1000; 07/12 anh cho đi lại thường).
- Thử lại sau khi đi lại thường + tua thật + bể 19 con (07/12 tối, 10 trận, sân noel): thắng 9/10 (thua Huh Cat seed 1, Huh còn 712) · 22.98–25.93s (dài hơn ~3s vì tua thật) · 3 trận LẬT KÈO ở 21.5s (cú 666). Mỗi trận chỉ kịp hoá 1 lần (lần bấm 2). Chữ đầu băng (CH / ◀◀ REWIND / II PAUSE) giờ 1 dòng sát mép dưới màn (góc trên đè tên tiêu đề, dòng trên nữa đè câu CTA lúc máy zoom).
- Thử (07/12, 10 trận, bản cũ): vs Huh Cat 20.2s · Boxing 20.07s (Larry còn 615) · Berserk 21.27s (còn 694) — cú 666 gần như chắc kết trận ở nút thứ 13. Popcat bất tử: 6048 dame/25s (vì 666/nút sau khi lên nấc 3). Larry đang KHOẺ: thắng cả 10 trận thử → nếu anh muốn cân hơn: giảm PAUSE / MUTE, hoặc REWIND chỉ hồi một nửa.
- 💡 Ý tưởng nâng chất (bàn với anh, CHƯA làm): Larry đấu Evil Larry → kênh VS hoá thành Evil Larry (2 Larry cùng 1 vũ trụ) · REWIND đúng lúc đối thủ vừa tung chiêu to = đối thủ phải tung lại (khoảnh khắc lật kèo người xem nhớ) · bỏng ngô vơi dần theo máu.

## 🐶 Sus Dog (`susdog`) — khối `SD_*` / `_sd*` trong js/game.js
- (anh 07/12) ĐÊM GỌN 2.5s (`SD_NIGHT_S`): bỏ ngủ + lẩn vào bóng tối. Đêm xuống chỉ tối trời + sói hú; Sus Dog vẫn đi lại, bắn súng Xạ thủ… như thường (trước đây đêm đứng im → đang cầm súng thì khựng). Mắt sói đỏ rình ở mép 0.35s → giây 0.8 sói lao ra từ mép GẦN địch, vồ lướt qua 200 → trời sáng đúng mốc 2.5s. Ngày giữ nguyên 300 tick.
- Đo (sân noel, đấu Popcat vô hạn máu): bản mới 1237 dame / 25s (6 trận), bản cũ 1223 (4 trận) — sức gần như không đổi.

## ⚔️ Maxwell — EXCALIBUR (anh 07/12) — khối `XC_*` / `_xc*` trong js/game.js (ngay trước khối Gigacat)
- Roll ra (1 lần / trận, `_mwXcUsed`) → kiếm văng ra CẮM GIỮA SÂN (0.55s) → Maxwell đi tới → chạm lần đầu: giằng co 1.5s (3 nhịp kéo, giật lùi theo nhịp, kiếm nhích lên) → giơ kiếm gồng 3.5s đứng yên, KHÔNG quay theo địch; kiếm to dần ×2.7; giây 3 địch bị ÁP CHẾ đứng yên (`_xcPin`, nằm trong `_hardCC`) → chém dọc về phía địch: lặng 0.2s chấm đỏ loé → vung 0.07s → khung va chạm (chẻ đôi đen/trắng theo đường chém · nền trắng bóng đen viền đỏ · trắng tắt dần) → MÀN SÁNG dựng đứng chạy dọc vết xẻ tới mép sân trong 0.15s (chân trắng → đỉnh đỏ, tia sáng vọt lên), đá vỡ 3D + bụi bật 2 mép; vệt vung trăng khuyết; vết xẻ = RÃNH SÂU 3D (mép lởm chởm, thành rãnh phía xa lộ ra, nứt nhánh, dung nham đáy nguội 2.5s, ở lại hết trận), 1000 dame mọi địch trên đường chém.
- VFX học từ video mẫu anh gửi (TikTok @dialogical, cảnh Excalibur bóng tối, 4.5–7.8s + 9–12.3s; bản tải ở `D:\meme-anime-lab-videos\ref-excal\`). Dựng lại bằng code, KHÔNG cắt khung phim (bản quyền).
- Ảnh kiếm: GPT vẽ phông xanh (`_source/maxwell/excalibur_raw.png`) → gkey → `assets/img/maxwell/MAXWELL_EXCALIBUR_IMG.webp` 204×720.
- Tiếng (tiếng chung, không mượn signature): se_whoosh_fast · se_sword_clash+kn_boom_low (cắm) · se_tremor + se_impact_stop (giằng co) · se_rock_break+ep3_shine (rút) · se_charge+se_aura (gồng) · se_katana_a (vung) · se_big_slash+se_super_hit (chém).
- Rút kiếm lên → chữ "HE'S WORTHY" (Press Start 2P, kem viền đỏ, nảy 0.12s, 1.4s). Kiếm cầm TRƯỚC MẶT 1 khoảng (chuôi lùi theo bề ngang kiếm, không đè mặt).
- Gồng (làm lại 07/12): sét đen gấp khúc chớp đổi hình mỗi 3 nhịp (bản cũ trông như cây) · lửa sáng 4 lớp ôm lưỡi kiếm chạy từ chắn lên mũi · đốm sáng bay lên · loé ngang + sao 4 cánh ở chắn · cột sáng từ mũi kiếm ·
  aura hình ngọn lửa trùm cả Maxwell + kiếm, SÓNG viền lửa nở ra mỗi 0.25s + vòng sóng loang trên sàn (`_xcSurround`).
- 🗡️ (anh 07/12 sửa luồng) Roll ra → kiếm văng ra cắm giữa sân rồi NẰM CHỜ (`ph:'stuck'`, `_xcIdle`): Maxwell vẫn đi / đánh / xoay món như thường.
  Chỉ khi THÂN Maxwell CHẠM chỗ kiếm (≤1.3×size) → BỎ món đang cầm (vỡ vụn; sổ Death Note đang viết thì đóng) → giằng co rút kiếm → gồng → chém. Không bao giờ chạm = không rút.
- 🛡️ (anh 07/12) CẦM EXCALIBUR (từ lúc chạm kiếm: giằng co → gồng → chém) = MIỄN choáng + khống chế cứng hẹn giờ + làm chậm (xoá mỗi nhịp, cạnh khối Chonky).
  Chưa miễn được kiểu bị TÓM theo máy trạng thái của meme khác (Gigacat bê, Troll Face nuốt…) — xoá cờ đó sẽ hỏng chiêu của họ; cần thì bàn với anh.
- 🎲 (anh 07/12) Bỏ luật 50% ra sổ Death Note ở lượt 1–2: mọi món ngẫu nhiên đều nhau (`_mwPickItem`), sổ + Excalibur vẫn 1 lần / trận.
- 🎬 Kịch bản quay ép lần xoay 2 ra Excalibur: `tools/x/lab/steer-mx-xc.js` (anh cho phép, trận Maxwell vs Duolingo seed 6 sân space — luồng chạm mới: 5/10 seed Maxwell thắng bằng nhát chém).
- 🌑 (anh 08/12, mẫu YouTube f1JT8z-3cV0 "Saber Alter Excalibur Morgan" — CHỈ lấy hình, tiếng video là nhạc phim có giọng hát → không dùng) GỒNG KIỂU SABER: rút ra → 0.45s sân TỐI OM (`_xcDark`, quầng sáng chừa quanh Maxwell + kiếm, thanh máu + hồi chiêu vẽ lại nổi trên lớp tối) →
  0.9s dải sáng tím-hồng + hạt vàng từ KHẮP MÀN HÌNH xoáy hút vào lưỡi kiếm (`_xcGather`, không lưu trạng thái, tính theo nhịp) → k 0.78 cột sáng vọt lên, bóng tối ngả đỏ, sàn hắt đỏ → chém; tối tan sau khung va chạm.
  Bỏ dải tím cũ (`_xcRibbons`); sóng viền lửa toả RA chỉ chạy sau k 0.78 (lúc đang hút vào không toả ra).
  Tiếng mới (anh chê tiếng rút + gồng cũ chưa cool): `mx_xc_draw` "shiing" ngân (rút) · `mx_xc_dark` (tối ập xuống) · `mx_xc_gather` riser dâng tới đỉnh đúng nhát chém — bỏ chồng rock_break / shine / charge / aura.
- 🎆 (anh 08/12) Nhát chém trúng địch: thêm hiệu ứng Effekseer `maxwell/XSlash` (tktk01 Sword8 — chữ X đỏ → sao 8 cánh → nổ đỏ hồng) trên mỗi địch trúng chém. Chỉ nâng NHÁT CHÉM (anh: "nâng cấp phần chém cuối thôi") — đã thử loé đỏ BloodLance ở mũi kiếm rồi bỏ. Công cụ: `docs/notes/vfx-cong-cu.md`.
- ✅ 07/12: đã chạy thử (ép roll, Pop Cat 3000 máu: trúng đúng 1000; hạ gục giữa chừng vẫn chạy hết chuỗi) — Ver phát hành 07/12. Chưa: nghe tiếng trong video, đo cân bằng, roll tự nhiên.

## ♾️ Mewing Cat — KẾT 2: INFINITE VOID (anh 07/12) — khối `IV_*` / `_iv*` trong js/game.js (ngay trước `_mwPurpleDraw`)
- (anh 08/12) Mewing ĐỨNG YÊN tại chỗ mở lãnh địa (bỏ bay vào tâm hố + bỏ nhún / lắc; hố + nền vẫn giữa màn để phủ kín khung). Tiếng mở = `mw_iv_braam` (BRAAM điện ảnh, myinstants) — BỎ giọng "Ryōiki Tenkai" (anh: không lấy sound có voice) và bỏ boom chồng lúc mực bọc màn.
- Đầu trận 50/50 (`_mewEnd`, Math.random CHỈ khi có Mewing → seed cũ của trận có Mewing đổi diễn biến): 'purple' = thanh màu cũ → đủ bộ 4 tư thế lần 2 = HOLLOW PURPLE ·
  'void' = THANH MỚI (ô đen, sáng trắng → xanh lam; cảnh báo "⚠ INFINITE VOID n/4" trắng xanh) → đủ bộ lần 2 = INFINITE VOID. Cách đầy thanh GIỮ NGUYÊN như cũ (Claude tự đặt, báo anh).
- Chiêu (~3s, trận đứng hình, mọi tiếng meme khác dừng): giọng "Ryōiki Tenkai" (`mw_ryoiki_tenkai`, có sẵn chưa dùng) + hoá Gojo → mực đen TRÒN văng ra từ Mewing, mực = cửa sổ nhìn vào lãnh địa, bọc kín cả màn (che cả tên trận, ẩn chữ HTML) →
  lãnh địa theo ảnh mẫu anh gửi (dựng bằng CODE): nền đen tinh vân xanh, sao dạt ra, hố đen giữa (vành sáng trắng xanh, ánh vàng dưới trái, vệt xoáy, đốm sáng chạy vòng, chớp mở hố), mực trắng văng ở 4 góc ·
  Mewing bay lên lơ lửng giữa hố, quầng xanh sau lưng, lắc nhẹ · khung KÉO RỘNG (×0.6) · địch rã thành hạt (màu lấy từ ảnh, phía gần hố rã trước) xoáy hút vào hố, máu tụt về 0 theo → tan hết = `_forceKill` (+ quân triệu hồi phe địch) = KẾT TRẬN. Lãnh địa ở lại tới màn kết.
- Thanh máu vẽ lại trên lãnh địa (`_hbLast` nhớ vị trí thanh máu thế giới). Tiếng: mw_ryoiki_tenkai · kn_boom_low (mực kín màn, lúc tan hết) · ep3_shine + se_aura (hố mở) · se_whoosh_fast (mỗi meme bắt đầu rã).
- 🖼️ (anh 07/12 chê bản dựng code "xấu": "đưa gì bê nguyên vào") NỀN = CHÍNH ẢNH ANH GỬI: `MEW_VOID_BG.jpg` (xoá Gojo + chữ, phóng ×3, nới dọc bằng 2 dải nền 2 bên của ảnh, mép lượn; tâm hố `IV_PLATE`).
  Chuyển động (anh: "chỉ cần zoom vs cái ở giữa chuyển động, đừng làm phức tạp"): khung kéo rộng + ĐĨA XOÁY quanh lỗ quay (`MEW_VOID_RING.webp` = cung xoáy sạch bên trái ảnh lặp 3 lần, mép mờ) + đốm sáng chạy vành + chớp mở hố. Đã bỏ lớp vệt sáng code chồng lên.
  Dựng lại ảnh: `_source/mewingcat/ivlayers.py` (nền) + `ivdisc.py` (đĩa) (gitignore, chỉ trên PC) — ảnh sạch gốc ở `_source/mewingcat/void_clean.png` (gitignore).
- ✅ 07/12: ép chiêu chụp soát (Pop Cat) + 6 trận tự nhiên vs Huh Cat không lỗi. Chưa: nghe tiếng trong video, xem 2vs2.

## 🎬 Kịch bản video riêng (anh 08/12) — `tools/x/lab/`
- `larry-portal.js`: Normal Larry vs Wet Cat — quay `--a evillarry --b wetcat`. 0–5s Evil Larry đánh → giây 5 đứng hình, VẾT NỨT KHÔNG GIAN (răng cưa, lòng tối có sao, viền tím trắng, nứt nhánh) mở cạnh Evil Larry,
  TAY MÈO ĐEN ÚP (`larry-paw.webp`, GPT phông xanh — anh: đệm phải úp xuống) chui ra từ lòng vết nứt (gốc chìm trong bóng tối, không viền nào đè lên tay), chụp đầu Evil Larry kéo vào → nhiễu TV (`ltv_static`) → giây 7.12 `startGame` lại với Normal Larry (trận thật chạy tự nhiên). Seed 8 sân noel: Larry thắng.
- `steer-wg-tornado.js`: Skyrim Guard — trước giây 16 bốc trúng lốc thì thành rồng, từ giây 16 lần gọi sự kiện đầu = LỐC (anh cho can thiệp meme skill ngẫu nhiên). Seed 2 noel: Skyrim thắng 20.20s.
- `log-wg.js` / `log-iv.js`: chỉ ghi (rồng / lốc · kết Mewing).

## 😏👹 Troll Face — dạng TROLLGE (anh 10/12/2026) — `js/trollge.js`
- 3 DẠNG (anh 10/12 tối): thường → DẠNG NHỆN (ác mộng cũ, ảnh skill1-3/rageAttack/mouth) ở 60% máu — KHÔNG còn giảm 25% sát thương → TROLLGE ở 30% (dạng cuối, dồn hết buff: −25% sát thương nhận). Cú nhổ đập tường (nuốt-nhổ) 200 → 140. Ảnh gốc anh gửi (Trollge tay chân que, vuốt dài) → GPT vẽ lại nét + bảng 10 bộ phận tách rời (`_source/trollge/`, không commit) → `assets/img/trollface/TG_PARTS.webp`.
- KHUNG XƯƠNG CHẠY TRONG GAME (anh: "kiểu khớp model 3D", "di chuyển thật chứ không phải ghép"): IK 2 khúc cho 4 chi mỗi khung, chân tay CẮM CỐ ĐỊNH trên tường rồi mới bước (nhóm chéo) → không trượt chân;
  đường bò bo tròn ở góc (thân xoay liền), gần góc thì chồm thẳng người cho đầu không thò ra ngoài; đầu nhìn theo + thỉnh thoảng bẻ cổ giật. Tư thế khoá (biến hình 22 · vả 6 · tóm 13) sinh từ rig Python (scratchpad: rig.py / eng.py / anim.py / export.py — muốn sửa tư thế thì dựng lại script theo mô tả này).
- Biến hình 1.5s, battleFreezeTimer (cả trận đứng hình): vỏ cũ nứt (`_tfShedShell`) → đầu + thân trồi lên → tay phải / tay trái / 2 chân mọc ra từng khúc, bẻ ngược khớp rồi rắc về, cổ gãy nghiêng 90°, giơ vuốt. Tiếng: chuông Trollge `tg_bell` → rắc xương `tg_crack`/`tg_snap` → gầm `tf_nightmare`.
- 💡 Đèn chập chờn (anh 10/12, jumpscare): mỗi 1s đèn nháy rồi TẮT ~0.23s (tối om, chỉ còn 2 mắt trắng, thanh máu vẽ lại nổi trên), giữa lúc tối nó đổi chỗ trên tường (2/3 lần hiện sát địch).
- (anh 15/12) DẠNG 3 giảm 20% dame: vả 90 → 72 (`TG_DMG`), tóm quật 160 → 128 (`TG_GRAB_DMG`). Số bên dưới là số cũ. Sau đổi: Boxing Cat thắng 10/10.
- Đòn: vả vuốt 90 (hồi 0.5s, VĂNG địch lực 13 + khựng hình 3 nhịp; vết cào GORE: 3 nhát rách mép răng cưa, lòng thâm, máu phun + nhỏ giọt + vũng máu trên sàn; tiếng `tg_claw` = myinstants 'wolverine claws') · TÓM & QUẬT 160 mỗi 5s (0.87s, địch hard CC `_tgHeld` ghim đúng lòng vuốt, quật làm hố sàn Blender + tiếng hét jumpscare `tg_scare`) · địch đứng xa >3s thì lao qua sàn vồ.
- Cân (10/12 tối, bản 3 dạng): 10/10 thắng Huh Cat, trận nào cũng LẬT KÈO, thắng sát còn 8–212 máu → mạnh; chờ anh quyết có giảm không.

## 🕷️ Spider Cat (`spidercat`) — VFX làm lại 26/12/2026: TƠ NHỆN (`js/spidercat.js`, khối `SW_*` / `_sw*`)
- Bỏ sét tím kiểu Savitar (rối thành búi mỗi lần đổi hướng, 8s đầu không có gì). Dame / tốc độ gốc giữ nguyên.
- Đập tường = để lại 1 sợi tơ nối từ chỗ đập trước (`_swWall`, tối đa 14 sợi, 2 sợi kề nhau tự đan tơ ngang ở góc) + luôn kéo 1 sợi tơ sống. Va trúng ai = cả mạng rung (`_swHit`). Nhanh hơn meme thường = thân kéo vệt đen liền (shader `SW_VET`); nhanh gấp ~2 = không khí trước mặt bị bẻ cong (`SW_GIO`).
- Mạng tơ là lớp MẶT SÀN (`_swDrawFloor`): sàn vỡ thì tơ mất theo.
- 🕸️ DÍNH TƠ (anh 26/12): địch (cả quân triệu hồi) chạm sợi nào thì sợi đó bám vào người, bị kéo căng thành chữ V tới khi bứt ra bật rung; còn bám = chậm 15% (`SW.SLOW`, `_swSlowMul` trong moveLogic).
- 🧵 KÉN TƠ (anh 26/12): cứ 10 lần bị Spider Cat va trúng → bọc kén, đứng im 1s (`_swKen`, khống chế cứng trong `_hardCC`, không ra chiêu được; đang trong kén thì không đếm tiếp). 10 hạt trắng dưới chân địch = số lần đã trúng. Tiếng `sw_thwip` (myinstants "Web Thwip!"). Ý "bắn ná" cũ: BỎ, anh đã thay bằng kén.
- ⛔ (anh 26/12 tối) KHÔNG vẽ tơ dính trên người địch mỗi lần bị va (đã bỏ). Kén vẽ phẳng kiểu quả bóng bị chê "fake" → kén = shader `SW_KEN` bó sát đúng dáng ảnh địch (`_swKenSrc` lấy bóng thân làm độ cao, sợi mảnh quấn chéo, có sáng tối), chừa mặt. Vật quấn / phủ lên meme ảnh thật sau này làm kiểu này.
- Cân 26/12: Huh Cat thắng 4/6; Popcat bất tử 25s = 21 / 923 / 932 / 43 dame → rất THẤT THƯỜNG, trận nào đầu trận ít đập tường là gần như không lên được tốc (có từ trước). ⛔ (anh 27/12 "ai lại tăng tốc spider") GIỮ tốc đầu trận chậm như gốc, không tăng, không đề xuất lại.
- ⚔️ (27/12) Spider vs Boxing Cat: Boxing thắng 40/40 seed (cả 2 thứ tự đứng) → anh bỏ trận này. Spider vs Unchill Guy: Spider thắng 20/20.

## 🔴 Omega Cat (key `lasercat`, anh 24/12/2026; 26/12 đổi tên từ Laser Cat) — `js/lasercat.js` (khối `LZ_*` / `_lz*`)
- Nguồn: gif anh gửi https://tenor.com/vi/view/fat-cat-laser-eyes-angry-cat-cyclops-nara-gif-26030753 (mèo tuxedo béo đứng 2 chân, mắt đỏ bắn 2 tia). Ảnh `LZ_IDLE` = GPT phóng nét trung thành từ khung đầu gif (lúc mắt chưa rực), cũng là avatar.
- Cơ chế anh chốt: laser từ mắt theo hình ZIGZAG mỗi 2s ("như Apocalypse của DC" → hiểu là OMEGA BEAM của Darkseid, hành tinh Apokolips) · bị địch đánh thì nạp lại 2s · không bị đánh thì bắn tiếp. Không có đòn nào khác.
- TỰ ĐẶT: 2 tia / loạt, mỗi tia 200 dame, bay 0.3s, tia 2 tới sau 0.1s, luôn tìm tới địch · cháy / độc KHÔNG bắt nạp lại · choáng / khống chế = tạm ngừng nạp · tia đã bắn vẫn bay tiếp khi bị đánh.
- Hình: mắt đỏ dần theo mức nạp (vẽ thẳng lên khung ảnh, chỉ trong thân), bị đánh thì tắt phụt. Tia = shader (`LZ_FS`) khoảng cách tới đường gãy khúc + nhiễu lách tách; 5 khớp, địch ở sát còn 3 khớp. Hình hạ xuống `DY` + chừa mép trên để thanh máu không che mắt.
- 🔥 (anh 26/12) CƠ CHẾ MỚI, thay mục cơ chế + số 24/12 ở trên: Omega Beam = ĐÒN THƯỜNG (nạp 1.2s, 2 tia × 40). Mỗi loạt +1 nấc nhiệt: mắt đỏ hơn + KHÓ NGUỘI hơn (bị đánh mất 100% / 80 / 60 / 40 / 20% phần đang nạp ở nấc 0 → 4). Đủ 5 nấc → OPTIC BLAST kiểu Cyclops: gồng 0.5s, 1 luồng tia to quét loạn nửa sân phía địch 2s, mỗi lần lướt qua 60 dame (anh nerf 50% từ 120, "dame to quá"; cách nhau ≥0.3s), không bị đòn thường ngắt, xong về nấc 0.
  Tia to PHỦ TRÙM CẢ 2 MẮT ngay từ gốc + đi thẳng (anh dặn; bản đầu thắt nhỏ ở mắt bị chê). Shader `LZ_UFS`, viền sân bị nung `lzBurn`, sân tối đi lúc xả. Tiếng `lz_optic` = myinstants "cyclops optic energy beam". Số nằm hết trong `LZ` (js/lasercat.js).
  Đếm nấc cho người xem (anh dặn): 5 con mắt dưới chân `_lzDrawPips`, mỗi loạt sáng 1 con, đủ 5 thì rực, lúc xả tắt dần theo thời gian còn lại.
  Cân (26/12, sau khi anh nerf cả 2 chiêu): Popcat bất tử ~875 dame/25s (dưới chuẩn 1000, anh chọn vậy vì "dame to quá"; đừng tự tăng lại). Optic Blast ra lần đầu ở giây 8–10. ⚠️ Không chạy 2 lệnh sim.js cùng lúc (giành trình duyệt ngầm, 1 cái treo).
- 🔴 (anh 26/12, gửi ảnh mẫu Darkseid) TIA LÀM LẠI: 2 tia chạy SONG SONG cùng 1 đường (`_lzPair`, cách nhau 2×`HALF`), đoạn thẳng nét sạch, góc vát: ra 1 bên → quặt về vòng SAU LƯNG (vẽ dưới nhân vật, `_lzDrawUnder`) → bẻ góc → lao tới địch, địch xa thêm khúc chữ Z (`_lzZ`, tính lại theo chỗ địch). Bản cũ soi gương đan chéo + rung như sét = bỏ. Hình to thêm 10% (`VIS` 1.1, vùng ăn đòn giữ nguyên). Tia giữ trên màn lâu hơn (0.16 → 0.28s).
  ⚠️ Lỗi đã sửa: tia lệch khỏi mắt vì `_lastSprite` bị ghi đè cuối `draw()` làm mất `xf` → meme mới cần điểm bám trên thân thì tự lưu phép biến đổi riêng (như `_lzXf`). Lớp vẽ dưới nhân vật phải gọi NGAY TRƯỚC lúc vẽ nhân vật, sớm hơn là lệch 1 nhịp.
- Tiếng: `lz_beam` (myinstants Plankton Eye Laser) · `lz_charge` (Laser beam charge and shoot, giây cuối lúc nạp).
- Cân (24/12): Popcat bất tử 800 dame/25s · Huh Cat 0/3 (Huh Cat đánh liên tục nên cả trận bắn được ~1 loạt) · Chiyo-chichi 3/3. Con này kèo lệch theo đối thủ: gặp con đánh dồn thì tịt, gặp con đánh thưa thì mạnh.

## 🟡 Chiyo-chichi (`chiyochichi`, anh 12/12/2026) — `js/chiyochichi.js` (khối `CY_*` / `_cy*`)
- Nguồn: Short anh gửi `KJJJplS8A6s` (cảnh mơ Azumanga Daioh). ẢNH (anh 12/12 tối: "mờ thế, upscale toàn bộ"): vẽ lại TRUNG THÀNH bằng GPT (`ve-anh-gpt`, ref = khung clip đã upscale Real-ESRGAN anime)
  → `CY_BODY` + `CY_ARM_L/R` (tách tay theo mép thân nội suy qua vai; vai = `CY_RIG` trong js) · `CY_CLOSE` cận mặt (GPT + Real-ESRGAN ×2) · `CY_OMG` mặt hét "Oh my god" (GPT, xoá phông).
  Tay xoay quanh vai dựng 1 canvas tư thế mỗi khi góc tay đổi (`_cyFrame`, xoá cache viền / tô màu theo ảnh). Bản đầu dùng khung cắt thẳng từ clip → anh chê mờ.
- Tiếng: `cy_hello` · `cy_howareyou` · `cy_omg` · `cy_bird` (myinstants, cắt theo mốc chữ Whisper) · `cy_skyfall` + `cy_skyslam` = file anh gửi "Kaido jumps from the sky"
  tách đôi tại 2.09s (rơi / va chạm), đã lọc tạp âm (highpass 35 + afftdn + nén); SND_LUFS khai thấp 4 dB để to hơn tiếng thường (anh: "tăng sound"). Bỏ "Fine, thank you" (anh).
- Bộ chiêu (anh chốt 12/12 tối, lần 3): BƠI NHƯ TRONG HỒ — đầu hướng theo chiều bơi (bơi xuống chúi đầu xuống), mỗi sải: tay duỗi qua đầu → quạt mạnh xuống
  → vọt tới 1 đoạn → lướt chậm dần; gần cạnh thì LỘN NGƯỜI 2 chân ĐẠP vào cạnh bơi hướng khác (`_cySwim`, `_cyBox`).
  🍜 TAY MÌ (anh 16/12 — BỎ ngư lôi "lỗi lắm" + bỏ tát sát người): vào tầm TRUNG (mép tới mép ≤ 0.95 × 3.1 size) thì DỪNG, ĐỨNG THẲNG, quất CẶP 2 tay thay nhau
  liên tục: 20 dame / quật, tốc 2.5 (24 tick / quật), tay 1 vòng cung PHÍA TRÊN, tay 2 PHÍA DƯỚI, tay nào quất thì thân nghiêng nhẹ về bên tay đó; trúng thì địch văng lùi
  theo dame (`_cyKnock`, như `_jyKnock`). Vùng đứng có TRỄ (vào ≤0.75 tầm, ra >1.25 tầm; địch lùi thì lướt nhẹ tới, vẫn đứng) → không lật người bơi lại giữa 2 cú quất.
  Tay vươn VẼ RIÊNG (`_cyNoodleUnder` / `_cyNoodle1`, móc ngay trước khi vẽ thân trong game.js): đa giác theo đường cong trong toạ độ ẢNH GỐC, đúng màu + viền tay gốc
  (`CY_ARMG`: ruột #fddc5c, viền nâu 8.5 / rộng 40 trên ảnh 1100), nằm DƯỚI thân (vai khuất), đổi toạ độ sân → ảnh bằng phép biến đổi thật của khung (`f._cyWxf`).
  Tay rảnh dang nhẹ (thế thủ) cho tay mì từ sau lưng vươn qua không trùng chỗ. Khống chế CỨNG: tay mì đứng im; choáng thường: hỏng đòn, rút tay về.
  Tiếng: `cy_stretch` (myinstants 'Luffy arm stretch' 0.42–0.82s) lúc vươn · `cy_whip` (myinstants 'Johnny Test Whip Crack' 0.41–0.71s) lúc trúng.
  "Hellooo everynyan… how are you?" chỉ là tiếng nói thỉnh thoảng lúc bơi (~6s), gần ngưỡng chiêu cuối thì thôi nói + ngắt câu đang nói dở khi chiêu cuối bắt đầu.
  Tên "Chiyo-chichi" hiện 1 dòng (anh 16/12): `_nameParts` chỉ tách biệt hiệu ở " - " có dấu cách, gạch nối trần là 1 phần của tên.
- Chiêu cuối I WISH I WERE A BIRD (dưới 20% máu, 1 lần, ~5.4s): cận mặt 1.1s + 7 gương mặt OMG bật quanh + tiếng "Oh my god" → vừa phóng lên RẤT CAO (2.2s, xuyên viền trên) vừa nói
  "I wish I were a bird", dừng trên đỉnh tới khi nói xong (1.25s, gần hết câu mới lật đầu) → lao xuống như THIÊN THẠCH 0.83s gia tốc chậm → nhanh (vỏ lửa Blender `CY_FX_meteor`,
  tiếng rơi Kaido dài đúng cú lao) → 300 dame + pit Blender to + mảnh sàn → còn đúng 1 MÁU (đủ giết địch thì Chiyo thắng). Lúc trên trời: `_cyAir` → `_sdGone` (không bị nhắm / không ăn đòn).
  ⏸️ (anh 20/12) Tầm 3.1 → 2 × size · tốc 2.5 → 5 (12 tick / quật) nhưng mỗi tràng ĐÚNG 10 quật (5 cặp) rồi NGHỈ 3s (`ND_N` / `ND_REST`, `B.rest`; tính từ lúc tay cuối rút về) — 25 dame / quật (anh 20/12). 🏊 BƠI THẲNG theo hướng đầu, KHÔNG lái về phía địch / giữa sân; chạm cạnh HOẶC chạm vật thể (meme, quân triệu hồi) thì lộn người đạp chân bật đi hướng khác (dội như mặt phẳng), ⏸️ ĐANG HỒI CHIÊU (3s nghỉ) thì có XU HƯỚNG BƠI XA khỏi địch (lái đầu dần ra xa + đạp cạnh bẻ hướng ra xa, anh 20/12 tối), tốc bơi NGANG meme đi bộ thường (chặn trần `SW_VMAX` 1.25 × top, đo ~2.9 px/tick vs Popcat 3.1; trước cú vọt tới ~4× tốc thường), thanh hồi chiêu trên đầu = đồng hồ nghỉ (`CD_OF` `_cy.rest`). (số theo anh chốt).
  🐢 (anh 20/12 khuya) BƠI CHẬM CHILL: sải 1.2s quạt nhẹ, tốc TB ~1/3 meme đi bộ (đo ~0.9–1.1 px/tick vs Popcat 3.1), chạm cạnh / vật cản thì QUAY NGƯỜI CHẬM (0.57s) rồi đạp nhẹ bơi tiếp (`SW_*`). Nhập trận: đứng đợi hết `_entryTimer` như meme khác (trước bơi vọt ra giữa sân ngay từ đầu). 🔥 Vỏ lửa thiên thạch VẼ BẰNG CODE (khối lửa giọt nước liền mạch, mép gợn trôi theo tick, 3 lớp đỏ/cam/vàng + đốm lửa) thay sheet `CY_FX_meteor` (lửa nhọn đổi khung, anh chê gãy).
- Cân (16/12, bản tay mì): Popcat bất tử 1430 dame/25s (trên chuẩn 1000–1200 — số dame / tốc theo anh chốt) · vs Huh Cat 3/6, trận nào cũng sát (Chiyo thắng còn 1 máu sau thiên thạch).
- Ý tưởng chờ anh: kèo định mệnh × Duolingo (lớp tiếng Anh) · × Meowl (thấy chim thật).

## ⭐ Jotaro Cat (`jotarocat`, anh 14/12/2026) — `js/jotarocat.js` (khối `JT_*` / `_jt*`)
- Không có skill cũ trong repo → làm theo mô tả anh 14/12. Ảnh: 2 ảnh meme anh gửi → GPT vẽ lại trung thành (mèo trắng mũ Jotaro = `avatarUrl.webp`, Stand mèo tím = `JT_STAND.webp`).
  Anh chốt (14/12, sửa theo trang truyện anh gửi): Stand CHỈ HIỆN KHI TẤN CÔNG (trồi ra từ người Jotaro, xong rút về tan mất), NỬA NGƯỜI (thân dưới tan dần), TO hơn Jotaro 1.35 lần, nhô CHÉO LÊN sau vai. 2 dáng giữ nguyên mặt mèo: `JT_STAND.webp` (ưỡn ngực gồng tay: lúc hô / yare yare / lướt) · `JT_STAND_ATK.webp` (lao tới: lúc đấm). Tay đấm = TAY hiệu ứng nét Star Platinum `JT_ARM.webp`.
- ORA: địch trong ~3.2 tầm cận chiến → 3 tay phóng ra, 3 cú × 30, hồi 0.93s, tiếng `jt_ora` + `jt_punch`, vết lún nhỏ.
- THE WORLD lần đầu 2.5s từ lúc vào trận, rồi cứ 5.5s một lần tính cả lúc dùng chiêu (anh 25/12; `TW_FIRST` 141, `TW_CD` 232, đếm 72 bước / giây; đo lại: Popcat 1167 dame / 25s, Huh Cat thắng 7/7): hô "Star Platinum: The World!" (`jt_spcall` = giọng Jotaro, KHÔNG phải ZA WARUDO của DIO; cắt khoảng lặng giữa 2 vế) → 0.83s sau: cầu lan ĐẢO MÀU → co về → thế giới xám tím (`saturation` + `multiply`), Jotaro + Stand + thanh máu vẽ lại có màu.
  Mọi meme khác `_jtStopT` (trong `_hardCC` → ảnh động đứng 1 khung, đã soát 2 khung 0.3s), ghim vị trí; Jotaro miễn dame lúc dừng (chặn ở `takeDamage`).
  Lướt NAOYA (làm lại, anh chê ô vuông): 10 bước gấp khúc 25 hình/giây, vòng cung né thân địch ra sau lưng, đường vạch nét đứt + ẢO ẢNH mờ, KHÔNG khung / ô vuông (giống bản Sans anh duyệt 20/11), tan hết trước cú đấm. Địch KHÔNG quay mặt theo (`_jtFL`). Cú đấm 120, vết lún JoJo GIỮ tới lúc thời gian chạy lại rồi mới bay.
- Lần The World thứ 3, 6, 9…: dừng thời gian → "Yare yare daze" (`jt_yare`) → nhạc `jt_theme` (Jotaro theme, 140 BPM, file cắt từ 0.70s: nhạc vào mạnh đúng lúc lướt)
  → tay liên thanh mỗi tick, 16 cú × 15 theo nốt móc kép (1 ô nhịp, `jt_oraora`) → cú cuối 60 đúng phách mạnh (`jt_orafin`) = 300 → chạy lại. Trong lúc dừng địch giữ ≥1 máu;
  đủ dame giết → lúc chạy lại bị đấm BAY lộn vòng xuyên viền sân. Lúc dừng thời gian + lúc bay: `update()` thoát ngay đầu hàm → KHÔNG xài chiêu, không đếm giờ, ảnh động / gif đứng 1 khung (anh 14/12) (`_gcEdgeBreak`), ra ngoài thì chậm lại 1 nửa cho thấy rõ rồi vỡ. MÁY LÙI RỘNG 0.6 (`_jtCam`, bắt đầu từ lúc còn đứng hình) + giữ 0.5s rồi mới về con thắng. Số dame chiêu cuối = 1 số cộng dồn 15 → 300.
- 👕 (anh 14/12) Stand MẶC ĐÚNG ĐỒ STAR PLATINUM, chỉ thay bằng con mèo: giáp vai vàng khắc vân, khăn cổ đỏ cam, vân vàng trên thân + tay, găng đen đinh vàng — cả `JT_STAND`, `JT_STAND_ATK`, `JT_ARM`, `JT_CINE_STAND`. Mặt mèo + tóc + băng đô giữ nguyên.
- 🎬 CUTSCENE chiêu kết liễu (anh 14/12, theo giây 12–15 video JoJo Golden Spirit `9MEBAOUHLus`) = `_jtScreen` (lớp màn hình cuối, phủ kín, không thanh máu / chữ), tick 20–154 (2.2s): cắt 1 nghiêng người chạm mũ (`JT_CINE_SIDE`), vạch tốc độ tím toả dần · cắt 2 cận mặt (`JT_CINE_FRONT`), sao loé → Stand trồi lên, lửa trắng tím · âm bản đúng cú vào nhạc · máy vọt lên mặt Stand, nháy theo nốt móc đơn · loé trắng về sân → lướt → ORA ORA.
- 💥 Cú trúng kiểu game đối kháng JoJo (soi All Star Battle R + Heritage for the Future) = `_jtSparkDraw`: chùm gai vàng cam lõi trắng + kim nhọn + vòng mảnh + tàn lửa; liên thanh đan xen chùm XANH + chữ オラ; cú lớn thêm mực đen văng + thế giới âm bản 5 tick + ドゴォ.
- ⏱️ BẪY NHỊP: game chạy 1.2 bước logic / tick (GAME_SPEED × TIME_SCALE) → đếm trong vòng update là 72 / giây chứ không phải 60. Ver 1013–1014 vì thế nhạc lệch cú đấm. Giờ `S.t` chỉ tăng khi `tick` đổi = 60 / giây thật. Meme khác cần khớp nhạc thì làm y vậy. Đã đo: âm bản +0.75s, ORA đầu +2.25s, cú cuối +3.97s so với lúc nhạc phát = đúng phách.
- Cân: sim vs Popcat bất tử 25s = 945 trung bình (810–1080, 4 trận, 14/12) ở ORA 30 / TW 120 (dừng thời gian lâu hơn nên tăng ORA 20 → 30).
- 🥁 NHỊP (anh 14/12 trưa: "bị nhanh nhanh… skill vừa phải, có độ trễ vừa các cú chốt", Ver 1018): ORA = 2 cú dẫn x50 + cú 3 CHỐT x70 ghim tay 9 bước rồi địch mới bật ra (`ORA_STAY`), hồi 1.2s · The World: lướt 0.6s, Stand gồng 0.2s, đấm 150, đứng hình 0.4s ·
  chiêu cuối: 13 cú theo nhạc → im tiếng 0.3s Stand rút tay gồng (`U_RE`) → cú chốt đúng phách mạnh → đứng hình 0.65s → bay ra. Sửa mốc chiêu cuối phải giữ: U_NEG = U_MUS+45 · U_R0 = U_MUS+135 · U_FIN = U_MUS+238.
  Cỡ 44 → 46.2 (+5%). Cân lại: 915 / 25s (4 trận). Combo ORA tự bỏ khi địch bị hất xa, tay không dài quá ~1 thân Stand (Ver 1016).
- 🔁 (anh 15/12 khuya "jotaro nói nhanh quá, chỉnh speed về chuẩn") BỎ tăng tốc 1.41×: `jt_spcall` về file gốc 3.3s, mốc The World về CALL 47, T_OUT 50, T_IN 148, tele 150, đấm 160 (~3.5s). ORA giữ 50 / 50 / 50.
- ⏩ (cũ, đã bỏ) ORA 50 / 50 / 50 · The World hô → đấm ~2.5s: CALL 33, T_OUT 35, T_IN 105, tele 107, đấm 117, hết 118; `jt_spcall` nhanh 1.41×. Đo vs Pop Cat 1038 / 25s.
- 🔁 (anh 14/12 TỐI — THAY các dòng nhịp / lướt / lần thứ 3 ở trên) nhịp vừa phải, tiếng chuẩn:
  · ORA thường: 3 cú 30 / 30 / 40 (tổng 100) ở bước 6 / 22 / 40, hồi 1.4s; mỗi cú bật chữ オラ, cú chốt オラァ! (chữ đặt cạnh thân địch, KHÔNG lên thanh máu — `_jtKY`).
  · THE WORLD thường (200): hiệu ứng đóng băng CHẠY CÙNG câu hô — cầu lan từ chữ "The World" tới hết giọng (0–50), co về trong lúc tiếng đóng băng kêu (50–148, hết file `jt_spcall`)
    → HẾT tiếng mới TELE (bỏ lướt ảo ảnh Naoya: biến mất → hiện ngay, `tele_anime`) ra TRƯỚC MẶT địch → Stand bung → ĐẤM 200 (オラァ!, `jt_punch` nguyên bản) → thời gian chạy lại NGAY, địch bị đẩy.
  · CHIÊU CUỐI: CHỈ khi tới lượt The World mà địch DƯỚI 200 máu (`ULT_HP`) — tổng 13×10 + 70 = 200 nên chắc chắn hạ. KHÔNG hô; cutscene chạm mũ → "Yare yare daze" + chữ やれやれだぜ / YARE YARE DAZE kiểu JoJo
    → tele SAU LƯNG địch (hết chỗ thì trước mặt) → ORA liên thanh 2.75s từ nhấn mạnh +173 của nhạc (đo lại: 139.7 BPM, nhấn +44 / +173 / +354), mỗi cú bật オラ → rút tay gồng → cú cuối đúng +354, TAY TO ×1.7 → bay xuyên viền ra ngoài.
  · Mọi cú đấm chỉ dùng `jt_punch` (bỏ lớp se_super_hit). Cân: 750 / 25s vs Popcat bất tử (số dame anh chốt, không tự nâng); vs Huh Cat 1/4 nhưng trận nào cũng sát.
- Đạn bay của địch đứng giữa không trung lúc dừng thời gian (`_jtFreezeShots`). Quân triệu hồi + bầy UIA nhỏ cũng bị ghim tại chỗ (`S.pins`).

## Drooling Cats — cá mập nghiến nốt (anh 15/12 tối)
- Drooling CHẾT lúc cá mập đang ngoạm → con bị ngoạm ăn NGAY toàn bộ dame cắn còn lại (`_dlSharkFinish`, gọi đúng tick Drooling chết trong hàm chết của Fighter — trận đóng băng KO liền sau nên không đợi nhịp sau được). Đủ chết thì chết cùng = HOÀ.
- Trận Flower Cat vs Drooling Cats seed 1 (space) nhờ vậy thành HOÀ ở 31.23s.

## Beluga — thêm câu chat (anh 15/12 tối)
- 32 meme mới mỗi con thêm 4 câu trong `BL_VS` (Jotaro, Chiyo, Wizard, Larry, Shield, Steve, Bruce Lee, Summoner, Meowl, Gigacat, Battle Cat, Cat.exe, Flower, Gigachad, Poor Dog, Spider, Mechanic, Rubik, Supreme, Drooling, Boxing, Samurai Cheems, Morse, Azel, Duolingo, Sans, Capybara, Crunchy, Ninja, Friend Eldritch, Angry Cat, LeSunshine).

## 😈 Evil Larry — kiểu hiến tế + SỔ SỐ MẠNG (anh 21/12)
- Hiến tế có nhiều KIỂU (`EL_SAC` trong js/game.js), anh chọn từng video: `keo` = xúc tu nhấc bổng rồi giật tuột xuống hố · `xe` = xúc tu trói nhấc lên, 2 xúc tu từ 2 mép màn nắm đầu + đuôi XÉ ĐÔI, khựng, lôi cả 2 nửa xuống hố.
  Chọn: URL `?elsac=xe` (match-shot `--qs elsac=xe`) hoặc `window.EL_SAC_MODE='xe'` trong kịch bản `--inject`. Không chọn → máy tự băm theo nhịp trận (không đổi seed).
- 🗿 (anh 26/12) Nạn nhân KHỔNG LỒ trong kiểu `xe` (Gigachad Titan, hoặc meme nào đang vẽ cao > 45% sân): 4 xúc tu từ 4 góc cuốn CỔ · 2 TAY · CHÂN → kéo căng nứt da lộ thịt (lớp `GT_MUSCLE`) → xé tan 4 mảnh → mỗi xúc tu lôi 1 mảnh ra khỏi màn. Có meme cỡ thường chung đội (vd Gigacat) thì con đó bị xé đôi TRƯỚC rồi mới tới con khổng lồ (`EL_BIG_T2`). Code: `_elBigOf` / `_elBigCut` / `_elBigDraw`, chỗ cuốn + đường xé: `EL_BIG_P`, `EL_BIG_CUT`.
- Xúc tu to gần gấp đôi bản 20/12; pha xúc tu có áp lực: máy đẩy từ từ vào nạn nhân, viền sân đỏ đập theo nhịp tim, bóng xúc tu khổng lồ ngoe nguẩy từ 4 mép, tiếng đất gầm `l2p_rumble`.
- 🔢 CON SỐ KHỔNG LỒ (font Metal Mania rực lửa shader, số cũ đập xuống rồi CUỘN đếm lên số mới) sau hiến tế = TỔNG số mạng Larry đã hiến tế QUA CÁC VIDEO = `EL_SOULS_BASE` + số meme chết trận này (không đếm quân triệu hồi). Chữ 6666 vẫn giữ.
  ⚠️ SỔ: quay xong 1 video Larry hiến tế thành công → CỘNG số nạn nhân trận đó vào `EL_SOULS_BASE` rồi phát hành, ghi 1 dòng dưới đây. Quay lại video cũ: `?elsouls=N` / `window.EL_SOULS=N`.
  - 21/12: anh báo trước giờ mới hiến tế 1 con → `EL_SOULS_BASE=1` (video tới hiện 2).
  - 21/12: quay "Evil Larry vs Chill Guy" seed 2 (hiện số 2) → `EL_SOULS_BASE=2` (video tới hiện 3). Quay lại đúng video này: `?elsouls=1`.
  - 27/12: quay "Gigachad & Gigacat vs Electric Guitar Cat & Evil Larry" seed 10 (`--song electricguitarcat=guitar_aot --inject tools/x/lab/steer-el-xe.js`, hiện 2 → 4) → `EL_SOULS_BASE=4` (video tới hiện 5). Quay lại đúng video này: `window.EL_SOULS=2`.
- 😎 (anh 21/12) Chill Guy trong kiểu `xe`: vừa bị nhấc bổng là BUNG BẤT TỬ (chớp âm bản, "NOT TODAY.", sét — dùng luôn lượt bất tử 1 lần/trận) nhưng cú xé vẫn phá bất tử → xé đôi (`_elCgPop` / `_elTear`). Kiểu `keo` giữ như cũ (Chill Guy thoát chết, con mắt mở). Kịch bản quay: `--inject tools/x/lab/steer-el-xe.js`.

## 🐈 Floppa (`floppa`, anh 21/12/2026) — `js/floppa.js` (khối `FP_*` / `_fp*`)
- Anh đưa mô tả (theo Roblox "Raise a Floppa 2"): HP 1000, chạm 15 · mỗi 1s "meow :3" · máu ≤300 mặc khiên (−30% dame nhận) + kiếm (chạm 15 → 40) · FLOPPA FURY lao tới combo 200 + Claw Mark (Floppa đánh mục tiêu bị đánh dấu +10%) · mỗi 10s ăn hồi 150.
- 🍖 (anh 24/12) Mỗi lần ăn FLOPPA FOOD to thêm 10% (cộng dồn, phình dần 0.22s): `FP.FOOD_GROW` / `GROW_S`.
- Số TỰ ĐẶT (anh chưa cho): Fury hồi 5s (đầu tiên 1.5s; ban đầu 6s, hạ vì yếu) = lao ≤0.55s rồi 4 cú tát × 50 cách 11 bước, cú cuối đóng dấu · Claw Mark 5s, đòn Floppa nào trúng cũng làm mới · chạm 0.6s/lần · đồ nghề 1 lần/trận · bị choáng / khống chế cứng thì TẠM DỪNG Fury + ăn (không mất lượt) · meow bỏ qua lúc đang bận.
- Ảnh: 3 ảnh thật Big Floppa từ Wikimedia Commons (`Big_Floppa_1791` đứng, `_1793` kêu, `_33` gầm) của @prozhony, **CC BY-SA 4.0** — ghi công ở đầu js/floppa.js + index.html. Tách nền rembg isnet, căn theo mắt / mũi, mặt nạ bán thân bo tròn (viền trắng của game không đi theo mép cắt thẳng). `FP_VIS_MUL` 1.25.
  Kiếm / khiên / bát pelmeni = GPT vẽ nền xanh rồi cắt. Tiếng: `fp_meow1/2` (2 tiếng kêu Floppa xen kẽ), `fp_pelmeni` (lúc ăn), `fp_growl` (lúc Fury) — myinstants.
- Cân (21/12): Fury 6s → Popcat bất tử 25s = 970 trung bình (3 trận); vs Huh Cat thua 0/6 (Huh còn 116–250). Hạ Fury 6s → 5s, mới thử 1 trận (hết hạn mức 10 trận). Chờ anh chốt có buff thêm không (đề xuất tát 4×60 hoặc chạm 0.4s).
- Ý tưởng nâng: tiếng "pelmeni" là signature Floppa → có thể cho ăn bất chấp đang đầy máu để kêu dày hơn; Claw Mark thành 3 vết cào đỏ trên mặt địch.

## 🦭 Yuki (`yuki`)
- 🐟 (anh 24/12) Mỗi con cá ăn được: hồi 50 máu + to thêm 3% (cộng dồn, `YK_FISH_GROW` js/game/50-flyingcat.js). Yuki vs Yuki ăn được cá của nhau; con vừa bị húc phải chờ cá rơi xuống sàn mới ăn được (cá văng ra từ thân nó).
- ⏱️ (24/12) Yuki vs Yuki DÀI: 20 seed sân noel, ngắn nhất 49.20s (seed 10) vì cá hồi máu bù gần hết dame. Đo thử húc ×1.6 (50 → 80, chỉ kèo Yuki vs Yuki): 7 trận 23.93–43.70s, 5 trận dưới 38s; đẹp nhất seed 2 = 23.93s, lật kèo 16.5s (309 / 554), thắng còn 106. CHƯA sửa game, chờ anh gật. (Đo: inject `window._ykImpactDmg`.)

## ♟️ Mittens (`mitten`, anh 21/12/2026) — `js/mitten.js` (khối `MT_*` / `_mt*`)
- Meme: bot cờ Mittens của chess.com (ELO 1 mà hạ cả kiện tướng). Ảnh = ảnh anh gửi 21/12 (Real-CUGAN ×2, xoá nền trắng, bán thân bo tròn). Dạng GRANDMASTER = cùng ảnh, chỉ đổi mống mắt xanh → đỏ (`MT_GM`).
  Quân cờ: GPT vẽ 2 bộ 6 quân (`MT_H*` thường → code nhuộm hologram xanh + vạch quét; `MT_X*` NIGHTMARE đen nứt đỏ, sừng, mắt đỏ). Tiếng: chess.com đi quân / ăn quân / chiếu / phong cấp + "Brilliant" lúc lên GRANDMASTER (myinstants).
- Cơ chế (anh 21/12): có Mittens → cả sàn kẻ bàn cờ 8×8 (lớp mặt sàn, chừa lỗ sàn). Trên đầu "ELO 1" → ≤50% máu "GM GRANDMASTER" (1 lần). Mỗi 3s 1 quân hologram trên ô trống; mỗi 3s cả bàn đi 1 nước đúng luật cờ (cự ly ngẫu nhiên, tốt / vua 1 ô, mã chữ L, không xuyên quân khác), ô đỏ báo trước 0.6s.
  Đứng yên thì đi xuyên được; quân TRƯỢT chạm ai dọc đường thì người đó ăn dame + bị đẩy lùi (`_hitReact` với điểm đẩy sau lưng quân), mã chỉ trúng lúc đáp. NIGHTMARE: địch đứng ở ô quân đó đi tới được đúng luật (tốt ăn chéo) → báo ô đỏ 0.45s rồi lao tới.
- Số TỰ ĐẶT: tỉ lệ / dame tốt 50% 60 · mã 15% 90 · tượng 15% 90 · xe 10% 110 · hậu 6% 150 · vua 4% 200 (anh 21/12: +20 mỗi quân so với bản đầu 40/70/70/90/130/180); mọi ô quân đi qua đỏ đậm như ô tới, mã đỏ theo đường chữ L; nightmare ×1.5 + hồi riêng mỗi quân 1s; tối đa 12 quân; tốt tới hàng cuối phong hậu (luật cờ, chữ PROMOTION!). Mittens KHÔNG đánh thường.
- Cân (21/12, 10 trận vs Huh Cat): bản đầu (×1.3, hồi 1.6s) thua 0/5, Huh còn 600–700 · bản hiện tại (×1.5, hồi 1s) thắng 1/5 — seed 2 LẬT KÈO 11.8s (Mittens 370 / Huh 1000 → Mittens thắng), các trận thua Huh còn 440–550. Vẫn yếu, chờ anh chốt buff.
- 🔁 (anh 21/12 tối) NIGHTMARE: không chờ nhịp 3s — quét địch mỗi 2 bước, thấy trong tầm là lao ngay; MỖI QUÂN hồi 2s (`GM_CD_S`) mới tự tấn công lần sau. Quân chưa có địch trong tầm ĐỨNG YÊN (anh 21/12: bỏ hẳn nhịp đi ngẫu nhiên 3s ở dạng này; thanh hồi chiêu chỉ còn nhịp hiện quân).
  Nhắm cả ô địch SẮP tới (đoán theo vận tốc sau 0.45s báo + trượt); xe / tượng / hậu lao HẾT đường thẳng theo hướng (ô đỏ tô cả đường). Đo: trước sửa 12–13 lần lao chỉ trúng 2–3; sau sửa trúng ~60%.
  Cân lại vs Huh Cat 3 trận: Mittens thắng 3/3, trận nào cũng LẬT KÈO (seed 1: 15.8s Mittens 190 / Huh 745; seed 2: 10.0s 460 / 1000; seed 3: 15.0s 280 / 775), 2 trận Mittens còn đúng 10 máu.
- 🚫 (anh 21/12) quân cờ KHÔNG đè ô nhau: ô quân khác đứng + mọi ô trên đường đỏ quân khác đã báo đều tính là bị chiếm (`_mtBusyFn`) → không dừng chung ô, không trượt xuyên quân khác. Đo 3 trận: 0 lần 2 quân chung ô.
- ⏱️ (anh 21/12) quân ĐẦU TIÊN hiện đúng 2s sau khi vào trận (đồng hồ hiện quân chạy cả lúc khựng đầu trận; đo 2.00s), nước đi ngẫu nhiên đầu tiên ~3.5s.
- ⏱️ (anh 21/12) GRANDMASTER: 2s hiện 1 quân (`SPAWN_GM_S`, lúc đổi dạng đồng hồ đang dư thì cắt về 2s). Đo 3 trận vs Huh Cat: Mittens thắng 2/3 (đều lật kèo), trận thua Huh còn 145.
- 💬 (anh 23/12) THẮNG TRẬN: bong bóng trắng kiểu khung chat chess.com "I conquer as Mittens." (mắt đỏ) → "I mean, Meow" (mắt hiền lại), 0.75s / 2.35s sau cú hạ gục (`MT_SAY`). Câu của anh; khuôn theo lời bot gốc: "*ominously* All chess players eventually crumble under my mighty paws … I mean, meow! Hehehe." (Deseret News 19/01/2023). Câu "conquer" không tìm thấy trong nguồn nào.
  Lời gốc khác dùng được sau này: "I am become Mittens, the destroyer of kings." · "I exist at this chess board through all times and realities." · "You are not long for this game."
- Ý tưởng nâng: câu chế giễu kiểu Mittens hiện dưới chân lúc lên GRANDMASTER; "checkmate" khi vua của Mittens hạ gục đối thủ.

## 🎺 Robbie Rotten (`robbierotten`, js/robbierotten.js, khối ROB_* / _rob*) — xong 22/12
- Đánh THEO LỜI BÀI We Are Number One: medley `rr_song` 26.6s, mốc chữ `ROB_T` (giây trong medley), đồng hồ performance.now(). Đã đo trên video: chữ ↔ đòn khớp tiếng (bài bắt đầu 0.41s sau đầu video).
- Đá theo phách 40 · WE/ARE/NUMBER 20, ONE! 110 · lưới 80 + đứng hình ~2s (30% chụp nhầm Robbie) · vỏ chuối SLIP 70, đập tường +50 · điệp khúc cuối 25×3 + 170.
- Bước theo phách, luôn hướng về địch (`_robSteer`). Tay sai vẽ lớp DƯỚI meme (`_robDrawUnder`), luôn trong sân. Robbie × Robbie: chung 1 bài hát.
- ⚠️ Tiền tố `_rr*` / `RR_*` là của RICK ROLL (`_rrPose`, `_rrMusic`, `_rrDanceT`) — Robbie dùng `_rob*`, đừng đổi lại.
- Cân (22/12): Popcat bất tử 1155 dame/25s · vs Huh Cat 1/4, Huh thắng còn 80–200, Robbie thắng seed 2 còn 10 máu (trận sát).
- Ý tưởng chờ anh: "God himself" (Robbie tím vàng) sống lại 1 lần · kèo định mệnh × Ricardo: thi nhảy.

## 📡👑 Morse Code Cat — pha THE LORD (`morsecat`, js/morseking.js, khối MK_* / _mk*) — 22/12
- Anh tả: ≤30% máu → thân vỡ thành chất lỏng ma trận (Upgrade của Ben 10) phủ cả sàn → đầu mèo khổng lồ mọc từ MÉP SÀN kiểu Venom, nhô 3s, lặn 1s, CHỈ nhận dame lúc nhô. Mỗi lần nhô nói 1 câu, từng chữ cái chạy thành hàng Morse quét lần lượt hết sàn sang mép kia như game piano, địch chạm thì ăn dame.
- Anh chốt trong lúc làm: gọi "THE LORD" (không OVERLORD) · đầu phải là ĐÚNG con mèo gốc (bản vẽ kiểu trùm game bị chê "xa vời nguyên bản") · to gần bằng cạnh sàn để meme đi sát cạnh đánh được · đầu sát mép, lộ đoạn nối ít thôi (nó là 1 phần của sàn) · mắt sáng rực · CHỈ mọc cạnh TRÁI ↔ PHẢI.
- Ảnh: `MK_CLOSED/HALF/OPEN` (3 khẩu hình từ MC_*, GPT chỉ làm mượt gáy + nối cổ), `MK_NECK` (cổ chất lỏng, code cắt lát uốn theo đường cong). Tiếng tự tổng hợp: `mk_dot/mk_dash` (cao độ theo làn), `mk_melt`, `mk_rise`.
- Số TỰ ĐẶT: chấm 10 · gạch 20 · 8 làn · chạy hết sàn 1.25s · tan chảy 1.1s · chỗ trúng đòn trượt dọc mép theo địch gần nhất (±175) · miễn khống chế / đẩy lùi suốt pha · quân của Summoner và Larry hoá Morse không có pha này.
- Câu trước 30% máu vẫn là câu lore cũ; 14 câu The Lord ở `MK_SENTS`.
- Cân: Popcat bất tử 25s trước khi sửa đã 2533 dame (mạnh sẵn). vs Huh Cat: trước 5/5 thắng, sau 2/3 (seed 1 thắng còn 370, seed 2 còn 190, seed 3 thua).

## 🪞 2 con GIỐNG NHAU đấu nhau (anh 23/12 "2 con giống nhau thì viền khác nhau")
- 1vs1 mà 2 bên cùng 1 meme → viền thân màu đội (xanh / đỏ, khớp màu tên phía trên), dày hơn viền trắng (`_rimMirror`, js/game/59-truoc-fighter.js). Thân GIỮ ảnh gốc, không tô màu. Meme tự vẽ phần thân riêng (như tay mì Chiyo) phải gọi `_rimMirror(f)` cho viền phần đó. Đã soát: Mittens, Pop Cat, Chiyo-chichi.

## 😤🖤 Unchill Guy — "he's not chill anymore" (`unchillguy`, js/unchillguy.js, khối UC_* / _uc*) — 22/12
- Anh tả: dạng chaos của Chill Guy, cận chiến + tốc độ, vào trận là Chill Guy rồi chấn đất biến thân, art đẹp không quá AI. Phải GIỐNG TRONG PHIM Final 2 ("m k xem phim à"), lấy "ảnh 1" = `tools/anime2d/ref/fin2/chaos_model.webp` làm form. Bộ áo rách Claude vẽ lúc đầu anh cũng cho dùng.
- 2 dạng (`B.form`): 0 = áo rách (`UC_U_*`), từ đầu trận · 1 = Chaos như phim (`UC_*`), biến hình ở 500 HP (≤50% máu), chấn đất lần 2. Thắng → trở lại Chill Guy đút tay túi quần.
- Mở trận: chill 0.55s (nhạc Chill Guy) → tiếng xước đĩa, quỳ 0.24s → chấn đất (hố + đá + gai trắng dưới sàn) → gầm 0.46s → đánh.
- Số TỰ ĐẶT: tốc độ ×1.3 (chaos thêm ×1.2, dame ×1.25) · đòn thường 12 / 0.45s · BLITZ 16+16+24 mỗi 2.6s (chaos 2.1s) · CRASHOUT mỗi 8s: 9 cú ×8 trong 0.6s, đá 35 + đập tường 35 · chấn đất 40 dame + choáng 0.4s cả sân địch.
- Hiệu ứng mực cọ: ảnh `UC_FX_*` sinh bằng `tools/x/uc-ink.py`. Tiếng chấn / đấm / kết cắt từ cảnh 2B của phim; nhạc + xước đĩa lấy ở myinstants.
- Cân: Popcat bất tử 25s 1180 dame. vs Huh Cat 5/5 thắng (seed 3 còn 10 máu, seed 2 còn 100).
- Thắng: đứng yên đút tay túi quần, KHÔNG dùng điệu nhảy ăn mừng chung (nhảy là thanh máu che mặt).
- Bẫy đã gặp: `addShake(str,dur)` có dur > str-2 → phủ màn trắng; CRASHOUT phải vẽ trên cùng + đánh từ hai bên, không thì bị địch che.
- 📏 (anh 23/12) Dạng chaos TO GẤP ĐÔI (`UC.CHAOS_SIZE`, cả hình lẫn vùng va chạm), lớn dần 0.3s lúc gầm, thắng thì về cỡ cũ. vs Huh Cat 4/5 (seed 2 thua, Huh còn 8).
- 🌕 (anh 23/12, THAY các dòng BLITZ / số ở trên) DẠNG THƯỜNG KHÔNG ĐƯỢC LAO về địch (đi lại như meme khác, địch vào tầm mới đấm; CRASHOUT đứng tại chỗ) — CHỈ CHAOS lao. BLITZ bỏ hẳn.
  Mỗi 5s chaos HÚ (`_ucHowl` / `_ucHowlStep`, trọn chiêu ~2.3s): hú 0.85s, địch bị ghim + hoảng sợ (`e._ucFear`, nằm trong `_hardCC`) → tan thành bóng đen → 3 bóng mờ cắt qua địch, mỗi nhát ĐÚNG 75 (không nhân ×dame chaos) → hiện lại đúng chỗ cũ. Lúc đã tan không ai đánh trúng (`_ucGone`).
  Đòn nào của chaos cũng ra vết cào nhọn (`slash`). Tiếng hú `uc_howl` = 2 tiếng sói ở myinstants trộn, hạ tông.
- 🎞️ (23/12, anh chốt "làm png, mỗi chuỗi ít nhất 20 frame, 24fps") CHAOS = GPT VẼ TỪNG KHUNG: 6 chuỗi x 24 khung (rình · chạy · vồ 2 nhát · hú · gầm · trúng đòn), `js/unchillguy-chaos.js` (`UQ.ON`), ảnh `UC_Q_*`, cắt bằng `tools/x/khung-tu-tam.py`. Cách làm + câu lệnh: `docs/notes/khung-gpt-24.md`. Bộ khớp ghép mảnh cũ (`UC_K_*`, bị chê "lộn xộn") đã xoá.
- 🌊 (23/12, anh "cần vfx chuẩn, hú thì tạo sóng âm và rung xung quanh") Hiệu ứng Unchill Guy = SHADER, khối `UQ_FS` / `_uqSong` / `_uqVut` / `_uqCat` / `_uqChop` trong `js/unchillguy-chaos.js`: hú = sóng áp suất toả theo hướng địch, méo + rung cả khung · cào = vệt nhoè đỏ thẫm + 3 vết cắt sáng · dậm biến hình + cú kết = 1 nhịp chấn động. Đã bỏ toàn bộ ảnh mực `UC_FX_*`.
- 🦴 (23/12) DẠNG ÁO RÁCH vẫn gắn khớp: `js/rig-limb.js` (chi uốn bằng lưới + IK) + `js/unchillguy-rig.js` (`UR.ON`, mảnh `UC_R_*`, cắt bằng `tools/x/rig-cat-manh.py`).
  Bẫy: chỗ gập gắt phải CẮT BỎ phần ảnh vượt tâm cong, ép lại là gối vỡ thành ô trắng · khung bóng mờ đặt `_noOl` để khỏi bị viền trắng · lúc lao phải ngắm vào địch, ngắm chỗ đáp thì tới gần chúi lung tung · sim phải tắt vẽ (`_ukFrame` / `_urFrame`).
- Thanh máu chaos giữ cỡ thường (to theo thân là che mặt lúc hú).
- Số mới: đấm 12 → 16, chaos ×1.25 → ×1.35 (bỏ lao xong thua Huh Cat 0/7). vs Huh Cat seed 2–4: thắng 3/3, còn 190 / 100 / 190 máu, cả 3 trận lật kèo, 19.75–21.62s.
- ⏱️ (anh 23/12, THAY mốc nửa máu ở trên) HOÁ CHAOS TỰ ĐỘNG khi vào trận đủ 8s (`UC.CHAOS_AT_S`), không cần mất máu. Đang CRASHOUT / bị khống chế thì chờ xong rồi hoá.
- 💨 (anh 23/12) CHAOS mỗi lần số dame của nó nảy trên địch → +3% (của tốc gốc) MỌI tốc độ, không trần: chạy, nhịp cào, hồi chiêu, tốc ra chiêu, hoạt cảnh. `_ucGain` gọi đúng 2 chỗ nảy số (`_takeDamageCore`, `_summonTakeDamage`), hệ số `_ucM(B)`, số lần `B.st`.
  Tăng tốc chiêu = chạy nhiều bước hơn mỗi nhịp (`A.du`), đừng nhân thẳng `A.t` (các mốc `A.t === n` sẽ bị nhảy qua). Quân triệu hồi có máu cũng tính. Địch đỡ / né, không nảy số thì không cộng.
- 🐺 (anh 23/12) BIẾN HÌNH CHAOS trọn 1.5s (`UC.BIEN_S` 0.8 + `UC.GAM_S` 0.7), choáng thường không ngắt được: tấm GPT 24 khung `UC_Q_BIEN` (ôm ngực gập người → mực lan → bờm bung → nén xuống → bật lên gầm).
  Anh dặn "add kèm effect để che nét vẽ AI": thân chìm thành bóng đen + khói đen mạch đỏ bốc quanh người (`UQ_FS.KEN`, chừa thanh máu), sàn bị hút vào (`HUT`), đá bay lên, 3 nhịp tim, máy đẩy nhẹ (`_ucCam`), nổ ra bằng chấn động cũ. Khói KHÔNG xoáy tròn (xoáy là của Kamui). Tiếng `uc_bien` tự tổng hợp + tiếng hú của nó hạ trầm.
- 🩸 (anh 23/12) SÁT KHÍ ĐỎ (bloodlust) viền quanh người khi ở Chaos, đậm dần theo số lần gây dame (`_uqDam`: 0 lần 0.2 → 10 lần ~0.5 → 30 lần ~0.8), viền trắng của thân cũng ngả đỏ theo. Vẽ trong phép biến đổi của thân (`_uqKhi`, gọi ngay trước viền ở 60-fighter.js) nên không trễ khi lao.
- Ý tưởng chờ anh: kèo định mệnh Unchill Guy × Chill Guy (gặp chính mình) · × Depressed Cat theo cảnh 1C của phim.

## 😺👄 Pop Cat (`popcat`, khối `_pop*` trong js/game/14-susdog-berserkcat.js) — làm lại hiệu ứng 23/12
- Anh: remake hiệu ứng, cơ chế giữ nguyên, tốc đánh mỗi phát 8% → 10% (`POP_SPD_K`), dame giữ 40, trần 5 phát/s.
- Đạn = cái mồm cắt từ ảnh há mồm gốc (`POP_MOUTH`), vừa bay vừa há ngậm · mồm trên mặt to dần 5 nấc (`_popFace`, `POP_HOLE`) · số "N POP" dưới chân trắng → vàng → đỏ (kiểu popcat.click).
- Bắn quá đà: bỏ ho sặc khói → TRẬT QUAI HÀM 1s (tiếng rắc, mồm kẹt há to, hết thì "pop" khớp lại).
- vs Morse Cat (sân noel, 20 seed): trước 0/20, sau 6/20, cả 6 đều lật kèo.

## 🍳 Crazy Dave Cat — "Lord, I'm 1 in disguise" (`crazydavecat`, js/crazydavecat.js, khối CDV_* / _cdv*) — 23/12
- Danh hiệu: anh gõ nguyên văn "lord, i'm 1 on disguse" (là TITLE của meme) → vào game sửa chính tả "Lord, I'm 1 in disguise", hiện nhỏ dưới tên như các danh hiệu khác (`defaultName` có " - ").
- Anh tả: giống Battle Cat, có cây ở dưới. Mặt trời rơi mỗi 2s, 1 cái = 50, nhặt đủ 2 lượt thì lượt sau gấp đôi: 1, 1, 2, 2, 4, 4, 8 (anh xác nhận 23/12; trần 8 là TỰ ĐẶT, trên 4 cái thì gộp vào 4 hình to hơn). Mỗi cây mua đúng 1 lần / trận, tự mua cây rẻ nhất khi đủ tiền.
- "750st" = nấm gây 750 SÁT THƯƠNG (anh xác nhận 23/12), giữ nguyên; cân bằng chỉ chỉnh số khác.
- Cây là THIẾT KẾ RIÊNG (hình, tên, tiếng của mình; chỉ lấy cơ chế anh tả), không chép hình / tiếng của game gốc. Atlas `CDV_PLANTS` 4×4 ô 320 (GPT vẽ 3 tấm). Tiếng `cdv_*` tự tổng hợp.
- Giá / máu / dame (TỰ ĐẶT hết, trừ 750): BOOM YAM 25, mìn chôn, lên nòng 0.8s, 80 dame vùng · BIG DURIAN 75, 300 máu, hút đòn (`CDV_TAUNT` 0.02) + kéo địch bước về phía nó, 3 hình theo máu · OKRA SLINGER 100, 120 máu, 9 / 0.95s · FROST RADISH 175, 120 máu, 8 / 1.15s + chậm 1.5s · LOTUS GATLING 450, 180 máu, 6 × 5 / 1.5s · ICE DRAGONFRUIT 500, 180 máu, ném vòng cung 34 vùng + chậm / 2s · NUKE CAP 800, phồng 1.2s (không ngắm được) rồi nổ. Dave 1000 máu, chạm địch gõ nồi 12 / 0.9s.
- Nấm nổ: `cdvIsle` = đa giác đúng 60% diện tích, vành ngoài vỡ thành 72 mảnh cắt từ chính mặt sân + viền rồi rơi; ngoài mảng KHÔNG vẽ sàn (`_cdvFloorClip` trong `_floorHoleClip`). Cây chỉ trồng trong vùng sẽ còn lại. `_cdvIsleClamp` giữ meme, quân triệu hồi, đạn trong mảng. Morse Cat: mảng giữ đủ bề ngang (đầu THE LORD mọc từ 2 cạnh). Loooong Cat: ép đường bò + thân vào mảng (`_cdvLcFit`). Trận sau sàn đầy lại.
- Cân (23/12, 10 trận): Popcat bất tử 1163 dame / 25s (969–1297, đo lúc sầu riêng 420 máu) · vs Huh Cat 7/7 thắng, đều bằng nấm nổ ở ~21.5–22.1s (420 máu: Dave còn 640–820; 300 máu: còn 550–640, seed 5 LẬT KÈO 15.3s 550 / 866).
- Biết trước: meme có hàm ngắm riêng (vd Unchill Guy `_ucTarget`) không bị sầu riêng hút đòn. 2 Dave đấu nhau chỉ hiện 1 hàng thẻ. Gặp Battle Cat: hàng thẻ Dave thu nhỏ nằm dưới bảng giá mèo.
- 🌱 (anh 23/12 "xài cây gốc đi m") ĐỔI sang 7 CÂY PvZ GỐC + hoạt cảnh thật PvZ2: Potato Mine 25 · Wall-nut 75 · Peashooter 100 · Snow Pea 175 · Gatling Pea 450 · Winter Melon 500 · Doom-shroom 800 (số giữ nguyên, khoá `k` trong code giữ tên cũ yam / durian / okra…). Tên cây kiểu tự vẽ ở trên = bản cũ đã bỏ.
  Nguồn: dữ liệu DragonBones 5.5 (atlas.json + skeleton.json + texture.png) ở github Gzh0821/pvzg_site, `src/.vuepress/public/assets/almanac-animation/<cây>`; mặt trời = `Sun PvZ2.png` (plantsvszombies.wiki.gg). Fandom chặn tải tự động.
  Dựng lại: `tools/x/pvz/` (chép vào thư mục nháp cùng dữ liệu `s/<cây>/`, dragonBones.js + pixi 5.3.12): `up.py a` → Real-ESRGAN ×4 → `up.py b` → `r.js j2.json` (chụp từng khung) → `atlas.py` (lưới 8 cột ô 320). Chọn khung lúc chơi: `_cdvFr`.
- 🧱 (anh 23/12) Mỗi cây 200 MÁU, óc chó 500 (cả mìn + nấm đang phồng cũng bị đánh được → nấm có thể bị phá trong 1.2s) · cây = VẬT CẢN TẠI CHỖ: không gì đẩy / hút đi, chặn đường cả 2 phe (`_im1/_im2` trong `_bounceFighters`) · các cây KHÔNG dính nhau: `_cdvSpot` quét lưới, khe hở ≥ `CDV_GAP` 0.6 × cỡ Dave. Mìn nổ khi địch tới tầm với (`MELEE_REACH`).
- 🌱 (anh 23/12 trưa "dame cây to lên, nấm khó mua hơn, hoàn toàn có thể thắng bằng cây") đậu 24 · băng 20 · 6 nòng 13×6 · dưa 90 · NẤM giá 1600 (trồng được sớm nhất ~24.4s) · MÌN KHOAI: 3s đầu vùi dưới đất không máu, không ai đụng được (mảng `cdvBury`, ngoài `_hpSummonArrays`), mọc lên 200 máu, địch tới gần nổ 200 + choáng 1s. Popcat bất tử 954 dame / 25s; Commeowder 6/6 thắng (3 trận không cần nấm); Battle Cat 3/7 thắng.
- 👁️ Trận Battle Cat vs Dave có 2 lần GLITCH 0.5s nhá Crazed Battle Cat (giây 6 + 16): `tools/x/lab/glitch-crazed.js` (chỉ dùng qua `--inject`).
- Ý tưởng chờ anh: đếm ngược to trên sàn lúc nấm phồng · kèo Crazy Dave Cat × Battle Cat (2 bảng giá đấu nhau).
## ♟️ Mittens — ngoại hình "dehydrated" (23/12)
- Người xem xin "dehydrated mittens / evil mittens from LEVY CHILL meme". Anh chốt: ELO 1 = ảnh dehydrated (`MT_IDLE`, cả avatar), GRANDMASTER = dehydrated MẮT ĐỎ (`MT_GM`). Ảnh nguồn trên mạng rất mờ, phóng Real-ESRGAN không nét được → GPT phục chế (giữ y hình, chỉ bỏ mờ). ⛔ Ảnh mờ thì phải làm nét TRƯỚC khi đưa anh xem.
- KÈO × Duolingo: đồng hồ còn ~1.8s, Duo nói "I teach chess too." rồi mới nổi điên (`DUO_CHESS_AT`, js/game/15-duolingo.js; bong bóng `_mtBubble`). Mittens yếu hơn Duo (~15% thắng / 34 seed); Dò seed kèo này chưa khớp hẳn lúc quay (23/12: đã bỏ Math.random trong lửa Duo + tâm laser theo hình vẽ, vẫn lệch ~3s) → quay xong phải đọc dòng "kết quả".
## ⏱️ Crazed Battle Cat — "He doesn't have time" (`crazedbattlecat`, js/crazedbattlecat.js, khối CBC_* / _cbc*) — 23/12 — XONG (Ver 1100)
- Anh gõ tiêu đề "he's dont have tiime" → sửa thành "He doesn't have time" (CHAR_BLURB_SHORT + chữ bật lên lúc cổng mở, chung kiểu chữ `ucFx 'say'` của Unchill Guy).
- Anh chốt: không bảng quân, không tiền, không con kiểu Cat God · cổng ở nền ngoài sàn · ĐÚNG 5s 1 lần tay thò ra thả 1 quân · thả càng muộn quân càng mạnh · đồng hồ đếm lên, số căng dần theo mốc.
- TỰ ĐẶT: lần thả đầu 1.5s · tay thò 0–0.42s, buông 0.62, quân chạm sàn 0.82, rút hết 1.05 · con chính cắn chạm 50 dame / 0.7s như Battle Cat.
- Bậc quân (TỰ ĐẶT, `CBC_T`): 1.5s chắn 100 máu / 18 dame (địch ưu tiên đánh) · 6.5s chạy nhanh 140 / 45 (3 cú) · 11.5s thả bom 200 / 65 (vùng) · 16.5s phun xa 280 / 95 (3 nhịp) · 21.5s đập vùng 380 / 140 · sau đó vẫn con đập vùng, +15% máu + dame mỗi lần, trần ×1.6. Mỗi quân sau 5s: +200 máu, hồi đầy, +30% dame.
- Đồng hồ (`CBC_LV`): 1.5s xám trắng nhỏ · 6.5s vàng, nảy mỗi giây · 11.5s cam, nứt · 16.5s đỏ, rung + méo · 21.5s đỏ viền đen viền đỏ, to nhất, viền cổng loé theo. Trước mỗi mốc 1s: tích tắc dồn; đúng mốc: số phóng to + 1 tiếng trầm nặng dần. Tiếng dùng `hit_light` / `hit_heavy` có sẵn, chưa có tiếng riêng.
- Lõi dùng chung `btcCats` của Battle Cat với cờ `cz` (5 nhánh nhỏ ở 40 / 41). 2vs2 hoặc 2 con cùng loại: chung 1 cổng + 1 đồng hồ, mỗi con 1 tay.
- 🖼️ HÌNH + HOẠT CẢNH GỐC The Battle Cats (anh 23/12: "lấy hình gốc đc mà, vid battle cat t xài suốt"): Tank (92) → Cow (95) → UFO (96) → Dragon (98) → Titan (99), sau 5s thức tỉnh thành bản MANIC. Khai ở `CBC_ART` (số đo từ công cụ, đừng đoán). Vụ nổ UFO + lửa rồng = lớp hiệu ứng gốc tách riêng (`BOOM*`, `FIRE*`).
  Dựng lại: `tools/x/battlecats/` (main.ts gói bằng esbuild từ mã nguồn mở battlecatsinfo; `job_*.js` chọn quân / khung; `sheet.js` ra lưới khung; `merge.py` đo + xuất webp). Lớp sáng cộng (glow) phải đổi độ sáng → độ trong, không thì ra khung đen.
- ✋ TAY BILL CIPHER = TAY GỐC cắt từ tập phim Gravity Falls S1E19 (anh: "xài tay của bill cipher đi, rảnh vẽ lại chi"), ảnh `BILL_OPEN / BILL_HOLD`; nét bàn tay gốc đã trích thành đường bao `CBC_ARM_OUT`. (anh 24/12 "phải chuẩn từ 1 cánh, k có nối", "cảm giác n chui ra từ cổng thôi") Tay = 1 ĐƯỜNG BAO LIỀN `_cbcArmDraw` (gốc → cổ tay → ngón, viền kem 1 mạch), gốc nhỏ + chìm dần vào lòng cổng, không gắn vào người Bill, quân nằm trong lòng bàn tay; glitch-crazed.js gọi cùng hàm. ⛔ Không dán ảnh bàn tay đè lên nét cánh tay. Bill gốc tay đen, KHÔNG găng. ⛔ Nhân vật hoạt hình có sẵn → lấy hình gốc, KHÔNG vẽ lại bằng GPT.
- Đo 23/12 (5 trận): Popcat vô hạn máu 965 + 1078 dame / 25s · Huh Cat thắng 3/3 (23.2–27.1s, còn 370–640 máu; seed 3 lật kèo 11.5s).

## 🏷️ Tên đặt cho video (anh 27/12)
- `chonkydog` = **Chonky Gut Boi** (đúng tên hiện trong trận), KHÔNG đặt "Chonky Dog". Leaderboard đã nhận cả 2 tên.
- Đặt tên file video theo TÊN HIỆN TRONG TRẬN. Riêng Spider Cat trong trận hiện "Spider Cat (ЪУЪ)" (tên gốc meme), tên file chỉ ghi "Spider Cat".

## 🕶️ Sung Jin-Chad (`sungjinchad`, js/sungjinchad.js, khối SJ* / _sj*) — 28/12
- Anh chốt 28/12: AURA FARM (quay mặt chỗ khác) · MOG · ARISE (bóng của CHÍNH đối thủ, cứ mất 250 máu 1 bóng, tối đa 4) · QUÊ "-9999 AURA" khi bị tóm / quật / hất ngã · đòn kết quay lưng bỏ đi. Tên viết đúng: "Sung Jin-Chad".
- ẢNH GỐC = gif anh gửi (tenor 9784079221226254113): cằm nhọn dài vô tận, tay chỉ quai hàm. Khung 10 tách nền (birefnet) = `SJ_IDLE`; `SJ_NOJAW` = bỏ phần cằm, lúc MOG code vẽ cằm phóng dài đâm địch (Claude thêm theo meme). KHÔNG mượn ảnh Gigachad.
- tenor.com bị mạng PC chặn, media1.tenor.com vẫn vào được: mã = base64url của số cuối link (8 byte) + `AAAAC` → `https://media1.tenor.com/m/<mã>/a.gif`.
- Tiếng (28/12, anh cho dùng tiếng gốc thoải mái): `sj_beat` = myinstants aura-farming, đúng 130 BPM, lặp 16 phách (7.385s) × 4 = 29.5s · `sj_arise` = câu ARISE gốc Solo Leveling (arise-solo-leveling, cắt 1.42–2.92s) · `sj_cam` = sword-slash-1 · `sj_mog` / `sj_que` tự tổng hợp. Đổi dáng 2 phách 1 lần, bị quê thì nhạc tắt rồi vào lại từ đầu.
- Bóng không có máu, không ai đánh trúng. Đòn kết là dame thường, con có mạng 2 / bất tử vẫn dùng được.
- Số Claude tự đặt. Đo 28/12: Popcat bất tử 1828 / 25s (cao vì Popcat không phá được hắn) · Huh Cat 2/2 (còn 100, 280) · Summoner Cat 2/2 · Boxing Cat 0/2 · Jotaro 0/2 (khống chế là khắc tinh) · Gigacat 0/2 (số cũ).
- 🟣 (28/12, anh chốt "1 đi") LỬA AURA tím bám dáng (`SJ_AU_FS`, `_sjAuraDraw`): lớn theo aura, bùng theo phách, luôn bốc thẳng lên, tan ở mép trên sân; aura > ~700 sàn quanh chân méo (`SJ_SAN_FS`); bị quê = lửa hoá khói xám. Chỉ là hình, không đổi dame.
- 🔪 (28/12, anh chê "như cắm tam giác vào cằm") MOG = kéo dài chính cằm trong ảnh gốc theo đường cong (`_sjJaw`, 22 lát), không vẽ tam giác thế vào. Vẽ xong vẽ lại thanh máu địch lên trên.
- 🕺 (28/12, anh: "sao nó đứng yên", "vừa đi vừa giật giật kiểu capcut", "vẽ thêm các pose đi") KHÔNG đứng yên nữa: mỗi phách (130 BPM) vọt 1 bước rồi khựng (`_sjBuoc`, `SJ.STEP`), giật phóng / rung / lật mặt chớp nhoáng (`_sjPose0`, `_sjLat`), bóng xanh hồng tách theo hướng bước (`_sjTach`).
  6 dáng mới GPT vẽ từ ảnh gốc (1 tấm lưới 3×2, `--ref` ảnh gốc): SJ_CROSS / FACE / HAIR / COLLAR / BACK (đòn kết) / ARISE. Khung 960×800, tai trùng chỗ ảnh gốc; tỉ lệ `_sjk` = 960/720 vì game khớp theo bề ngang. Đo lại: Huh Cat 3/3 (còn 100, 100, 190), Boxing Cat 0/3, Popcat bất tử 1900 / 25s.
- ⭐ (28/12, BẢN HIỆN TẠI, thay các dòng ARISE / MOG / đòn kết / đo ở trên) Luật anh chốt:
  - Aura KHÔNG bị skill tiêu. Ăn đòn tụt bằng số dame, choáng / khống chế còn một nửa; đủ 1000 thì chỉ choáng / khống chế mới giảm được.
  - Hạng E → S (`SJ.RANK`, mỗi 200 aura 1 hạng, S = 1000). S = LÃNH ĐỊA: aura lan từ chân hắn ra kín sân, sàn tối, luồng aura chảy, lửa quanh mép (`_sjLanhDia`, `SJ_LD_FS`, anh duyệt), địch chậm, bóng trồi lên liên tục; giữ ít nhất 3s dù bị cắt aura (`LD_MIN_S`, Claude đặt).
  - (anh "bỏ tấn công bằng cằm đi, thế mới cân được") KHÔNG còn đâm cằm / MOG, mọi dame do bóng. ARISE = chiêu thường 5s 1 lần. Hạng: D bóng chạy nhanh · C đánh 0.7s · B Arise 3.5s · A 2 bóng · S lãnh địa.
  - Bóng = MEME ĐÃ THUA hắn trên leaderboard: `tools/leaderboard/bong.js` (make.js gọi) ghi `js/sungjinchad-bong.js`, lấy 8 con mới nhất; dưới 3 con thì lấp LÍNH BÓNG TỐI quèn đúng chất Solo Leveling (`SJ_KIEM`, `SJ_GIAO`, GPT vẽ, 4 khung thủ · vung · chém · theo đà, `_sjKh`; không dùng mấy con tướng). Bóng chỉ đánh thường, không có skill. Chỉ là hình, không đổi sức mạnh nên seed cũ vẫn đúng.
  - BỎ CHIÊU KẾT LIỄU. Địch < 100 máu → rút bóng khỏi người 0.6s ngay giữa trận (`_sjRut`), không khựng, không thêm dame, không dài clip (giữ % xem hết).
  - Đo (sau khi bỏ cằm): Huh Cat 1/3 · Doge 3/3 (còn 100, đều lật kèo) · Boxing Cat 3/3 (còn 180–1000) · Popcat bất tử 2000 / 25s (cao: không ai cản thì hắn ở hạng S mãi). Khắc tinh = con có choáng / khống chế nhiều.
  - (28/12, Ver sau 1143) Anh: "aura tăng 100 mỗi giây, đang tăng quá nhanh" (trước 250/giây), rồi "mỗi lần giật giật thì tăng aura, thay vì theo giây" → aura cộng theo cú giật, lúc không giật (bị choáng, bị quê) thì không tăng. Rồi "giật nhanh quá, không có thời gian đi, vừa đi vừa capcut cho cân" + "giãn ra nhưng vẫn phải chuẩn nhạc" → mỗi ô 4 phách nhạc = 2 cú giật đúng cụm bass + vỗ tay của `sj_beat` (phách 0 và 1, file trễ 0.09 phách), rồi 2 phách đi liền mạch; +100 / cú (`GAIN`) ≈ 108 / giây; ARISE gọi trong đoạn đi, vừa đi vừa gọi, cú giật luôn được ưu tiên. Đã đo trên video: giật lệch tiếng ≤ 0.02s. Danh hiệu dưới tên: "Aura Farming". Đo: Huh Cat 0/3 · Doge 0/3 · Boxing Cat 0/3 (địch còn 325–850) · Popcat bất tử 915 / 25s (đạt chuẩn ~1000). Anh duyệt bù + "lính lãnh địa dame ngang lính thường, có lãnh địa dame và tốc đánh đều tăng": bóng cắn 20 (mọi bóng), có lãnh địa thì mọi bóng 25 dame / 0.5s, ăn đòn chỉ tụt aura nửa số dame. Đo lại (bản đi + giật): Huh Cat 1/3 · Doge 2/3 · Boxing Cat 2/3, 4/5 trận thắng là lật kèo; Popcat đo lúc còn tính theo giây · Popcat bất tử 2865 / 25s (cao vì không ai cản, giữ lãnh địa mãi).
  - Chạy 2 sim.js cùng lúc là treo (giành trình duyệt) → chạy lần lượt; 2 match-shot cùng lúc thì được.

## 🎤 German Cat — mít tinh + duyệt binh (`germancat`, js/germancat.js, khối GCM_* / _gcm*) — làm lại 28/12
  - Anh: "vẫn muốn nó phát biểu", bỏ ý chữ tiếng Đức bay, "cơ chế cũ nhưng phát biểu hoành tráng hơn, triệu hồi lính cũng vậy". Giữ: nói 240 nhịp, nghỉ 120, 2 lính 30 máu / 40 dame, −25% dame lúc nói, choáng là đứt bài.
  - Mới: bục + 2 loa + cờ xương cá + đèn pha + khán giả mèo; lính trồi từ hầm, dậm chân, loạt đầu tới cả sân (560, thường 320). Cứ 3 bài đọc TRỌN: xe tăng bìa các tông thay lính (mỗi lúc 1 xe), 200 dame nổ lan 70.
  - (28/12) Anh: "xe tăng và lính di chuyển và tính như vật cản meme, không được đi xuyên" → `_gcmBodies` đưa xe tăng + lính đang trồi vào `_bounceFighters` (`_gcmFix` = không xê, `_bodyR` = vòng va chạm khớp hình vẽ). Đo: 0 / 8524 lần đè nhau.
  - (28/12) Anh: "xe tăng nhiều máu lên" → 500 máu, là quân thật trong `germanSoldiers` (`_tank`), chạy + bắn ~3s / phát tới khi bị phá mới bẹp; German Cat chết thì xe bẹp theo.
  - (28/12) Anh chê ảnh phát biểu MÉO → thay bằng 70 khung THẬT của clip German Cat gốc (YouTube ASPhC1KeN-w, bản phông xanh; tiếng trùng `germancat_speech`, lệch 0,05s) ở `assets/img/germancat/noi/`, 20 hình / giây, miệng khớp từng chữ. ⛔ KHÔNG gọt / vẽ lại dáng đầu (em gọt khe giữa 2 tai → anh chê méo ngay), không co giãn thân trong `_gcmPose`. Phóng nét: thu về 260px rồi Real-ESRGAN x4plus (`D:\tools\realesrgan`). Ảnh lúc đi: đã bỏ mép chăn dính sau lưng + má, bo tròn tai trái.
  - Popcat bất tử 25s: 720 (bản cũ 633) → vẫn yếu so chuẩn 1000; Huh Cat thắng 4/4.

## 🐈 Adolf Catler (`feuerkatze`, js/game/21-adolfcatler.js) — sửa 28/12
  - Bỏ hẳn màn tự kết liễu (anh: "hơi vi phạm chính sách"): hết máu thì chết như mọi meme. Không làm lại.
  - Tay giơ = MIẾNG RỜI `FK_ARM.webp` (cắt từ ảnh chụp thật), bật chéo 48° từ sau người như lò xo rồi thụt vào (`_fkArmDraw`); thân luôn là 1 ảnh con mèo chính. Anh: "giơ tay chéo lên, làm thành tay tách rời xong thò ra còn hay hơn hình liền". Bản GPT vẽ lại bị chê "ảnh fake quá", ghép đầu sang thân khác bị chê sai tỉ lệ. Bài học: thêm dáng cho meme ảnh chụp → giữ nguyên ảnh gốc, chỉ thêm đúng bộ phận thật, làm rời.
  - KHÔNG đụng skill (anh: "k sờ vào skill của nó"). Chỉ nâng VFX khí: shader khói khối `FK_KHI_FS` tràn từ 2 van, rẽ quanh meme, đầu lâu bằng khói; khói đặc vẽ DƯỚI meme, trước người chỉ lớp mỏng 26% để đọc được mặt + thanh máu. 1.8 ms / lần vẽ.
  - (28/12) Anh: "khí độc gây ho cho tất cả kể cả triệu hồi, có hp là ho" → `_fkHoDung` / `_fkHoGhim` (loại quân không đọc stun thì chặn cả vòng của nó, ghim chỗ, rung 3 nhịp ho), khói ho phụt từ miệng `_fkDrawHo`. "Thấy rõ burn + khí" → `_fkDrawBen` (shader `FK_CHAY_FS`): lửa cam ở gốc ăn khí thành xanh axit, khí quanh người cháy loang, mỗi nhịp dame bùng 1 đợt, số dame cháy màu xanh. Dame y cũ (×1.5).

## 😱 Willem Dafoe nhìn lên (`willemdafoe`, js/willemdafoe.js, khối WD_* / _wd*) — thêm 28/12
  - Anh: "mỗi 5s nó lại nhìn lên hoảng hốt cho hết gif", mỗi lần 1 sự kiện khủng bố giáng xuống, "các sự kiện đều trung tính và tấn công tất cả" → sự kiện đánh cả chính hắn, đồng đội, quân triệu hồi có máu. Địch trúng thì tính dame cho hắn.
  - 6 sự kiện (`WD_EV`, rút túi không lặp): `tau` tàu cứu hộ đâm xuống, cửa mở, Alien Cat ra bắn 7 tia · `da` thiên thạch vỡ 9 mảnh, thủng sàn thật (`wdHoles`) · `guom` thiên giới giao tranh, gươm lửa kiểu Lucifer chém mất hẳn 1 góc sàn (`wdCuts`, meme bị chặn không đi ra đó) · tự nghĩ thêm: `bi` tàu lượn rải bí ngô (Green Goblin) · `neo` mỏ neo + xích móc lôi đi (The Lighthouse) · `mat` con mắt trên trời: ai cũng cứng đơ rồi bị quét tia.
  - ⛔ Alien Cat = mèo con XANH LÁ 2 râu (ảnh anh để ở Desktop), để nguyên ảnh gốc, chỉ thêm khẩu súng rời xoay theo mục tiêu. Dafoe = 30 khung gif gốc, chỉ tách nền + làm sáng, không vẽ lại mặt / tư thế.
  - Vẽ: shader riêng CHAY (lửa bám viền vật) / NO / TIA / TROI / MAT; lỗ + góc mất đăng ký `_floorHoleFns`. `_wdDrawUnder` phải gọi SAU `_fdDraw` (không thì hố đá đè lên tàu).
  - Đang nhìn lên thì choáng thường không ngắt được (gif luôn chạy hết), khống chế cứng thì vẫn đứng khung. Chạm người 90 dame / 0,7s (số tự đặt).
  - Đo: Popcat bất tử 25s 1180 (đạt); Huh Cat 1/4 (hơi yếu: Huh Cat choáng liên tục). Muốn mạnh hơn → tăng dame chạm, đừng làm sự kiện lệch về 1 bên.
  - Ý tưởng nâng sau: sự kiện đặc biệt theo đối thủ, 2 góc sàn cùng mất → sàn hẹp dần, cho người xem bình chọn "sự kiện nào rơi tiếp" ở comment.
