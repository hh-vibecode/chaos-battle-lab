# Bản đồ code game (tự sinh: `node tools/x/game-src.js --map`)

Code game = các mảnh `js/game/*.js` ghép theo thứ tự `js/game/parts.json`. Meme mới làm file riêng `js/<meme>.js`.

## [01-luu-tru.js](../../js/game/01-luu-tru.js) — 171 dòng
- 1: 💾 STORAGE (IndexedDB + cache đồng bộ, tự migrate từ localStorage)
- 62: EXPORT/IMPORT: chuyển dữ liệu (roster + ảnh avatar, VFX library, leaderboard, update note...) giữa các nơi lưu trữ khác nhau (VD: 

## [02-anh-hieu-ung.js](../../js/game/02-anh-hieu-ung.js) — 564 dòng
- 2: IDLE ANIMATIONS
- 3: Custom effect images (Doge fire burst, Giga Chad crack)

## [03-bang-meme.js](../../js/game/03-bang-meme.js) — 140 dòng

## [04-roster.js](../../js/game/04-roster.js) — 780 dòng
- 2: ROSTER (localStorage)
- 120: ROSTER UI
- 255: ADD CHAR MODAL

## [05-thu-vien-vfx.js](../../js/game/05-thu-vien-vfx.js) — 751 dòng
- 2: DEBUFF VFX (dùng chung toàn bộ char)
- 189: 🎬 VFX LIBRARY (thư viện hiệu ứng, preview chạy thật)
- 589: 🔧 XỬ LÝ SPRITE SHEET LƯỚI KHÔNG ĐỀU (an toàn: cần người nhập số frame/hàng, không tự đoán mù)

## [06-nen-menu.js](../../js/game/06-nen-menu.js) — 199 dòng
- 2: NỀN VŨ TRỤ (sao nhấp nháy + nebula + sao chổi)
- 133: SCREEN NAV
- 146: 🏆 LEADERBOARD: thắng/thua/hoà theo từng nhân vật trong roster (lưu bền qua storage)
- 155: 📝 UPDATE NOTE: nhật ký thay đổi hàng tuần, gắn với 1 nhân vật (avatar+tên tự kèm theo)

## [07-am-thanh.js](../../js/game/07-am-thanh.js) — 816 dòng
- 2: SOUND ENGINE
- 8: AUDIO SAMPLES
- 645: ƯU TIÊN SOUND ULTIMATE: phát qua bus RIÊNG (không bị lặn theo _mixGain) + tự làm lặn tạm mọi sound khác trong lúc nó phát

## [08-loi-game.js](../../js/game/08-loi-game.js) — 319 dòng
- 2: GAME ENGINE

## [09-electricguitarcat.js](../../js/game/09-electricguitarcat.js) — 388 dòng
- 1: 🎸⚡ SÓNG ĐÀN ĐIỆN (Electric Guitar Cat)

## [10-friend-vo-manh.js](../../js/game/10-friend-vo-manh.js) — 434 dòng
- 1: 🐈‍⬛ FRIEND BỊ TIÊU DIỆT: VỠ THÀNH MẢNH NẰM LẠI → CỔNG HẮC ÁM MỞ RA, TAY BÓNG TỐI VƠ HẾT MẢNH VÀO

## [11-supremearbiter.js](../../js/game/11-supremearbiter.js) — 385 dòng
- 1: 😼 THE SUPREME ARBITER — "Kneel before my paw."

## [12-scaredhamster.js](../../js/game/12-scaredhamster.js) — 742 dòng
- 1: 🐹 SCARED HAMSTER

## [13-boxingcat.js](../../js/game/13-boxingcat.js) — 533 dòng
- 1: 🥊 BOXING CAT

## [14-susdog-berserkcat.js](../../js/game/14-susdog-berserkcat.js) — 143 dòng
- 1: 🐶🌙 SUS DOG — MA SÓI
- 33: 😾⚔️ BERSERK CAT

## [15-duolingo.js](../../js/game/15-duolingo.js) — 306 dòng
- 1: 🦉 DUOLINGO — HỌC MUỘN: ĐỒNG HỒ 23s, STREAK FREEZE, "LAST CHANCE!"

## [16-azel.js](../../js/game/16-azel.js) — 165 dòng
- 2: 🎧 AZEL — BEATBOX DUBSTEP (nguyên clip YouTube phông xanh)

## [17-droolingcat.js](../../js/game/17-droolingcat.js) — 272 dòng
- 1: 🤤💧 DROOLING CAT — DÃI NHỎ TỪ MỒM, ĐỌNG THÀNH VŨNG NƯỚC (piranha → cá mập)

## [17b-dl-duoi-nuoc.js](../../js/game/17b-dl-duoi-nuoc.js) — 209 dòng
- 1: 🦈🌊 DROOLING CATS — THỨ Ở DƯỚI NƯỚC (anh 30/12/2026)

## [18-wetcat.js](../../js/game/18-wetcat.js) — 109 dòng
- 2: 🌧️⚡ WET CAT — MƯA THEO CHÂN + SÉT

## [19-epicsaxguy.js](../../js/game/19-epicsaxguy.js) — 286 dòng
- 1: 🎷 EPIC SAX GUY

## [20-cornelius.js](../../js/game/20-cornelius.js) — 312 dòng
- 2: 🍳 CORNELIUS

## [21-adolfcatler.js](../../js/game/21-adolfcatler.js) — 751 dòng
- 2: ☠️🟢 ADOLF CATLER — VAN KHÍ ĐỘC

## [22-friend.js](../../js/game/22-friend.js) — 534 dòng
- 1: 🐈‍⬛ FRIEND

## [23-chonkydog.js](../../js/game/23-chonkydog.js) — 125 dòng
- 2: 🐶🗼 CHONKY DOG

## [24-doorbellchud.js](../../js/game/24-doorbellchud.js) — 254 dòng
- 2: 🔔⛓️ DOORBELL CHUD

## [25-scootercat-drivercat.js](../../js/game/25-scootercat-drivercat.js) — 188 dòng
- 2: 🛵🔥 SCOOTER CAT
- 43: 🚦 DRIVER CAT — Ô TÔ / XE BUS / TÀU HOẢ

## [26-holycat.js](../../js/game/26-holycat.js) — 88 dòng
- 1: 👼 HOLY CAT — DẠNG THIÊN THẦN

## [27-alottadameguy.js](../../js/game/27-alottadameguy.js) — 138 dòng
- 1: 🪚 A LOTTA DAME GUY

## [28-depressedcat.js](../../js/game/28-depressedcat.js) — 671 dòng
- 3: 🟣 MEWING CAT — HOLLOW PURPLE (kiểu Gojo)
- 20: 😿 DEPRESSED CAT — KẾT LIỄU "SHINRA TENSEI" (kiểu Pain, Naruto Shippuden tập 162)

## [29-mewingcat.js](../../js/game/29-mewingcat.js) — 241 dòng
- 1: ♾️ MEWING CAT — KẾT 2: INFINITE VOID (anh 07/12)

## [30-arabiccat.js](../../js/game/30-arabiccat.js) — 479 dòng
- 1: 🧞 ARABIC CAT

## [31-samuraicheems-poordog.js](../../js/game/31-samuraicheems-poordog.js) — 262 dòng
- 1: ⚔️🌊 SAMURAI CHEEMS
- 64: 🥣 POOR DOG — "Kick a poor dog. Karma kicks back."

## [32-mechaniccat.js](../../js/game/32-mechaniccat.js) — 238 dòng
- 1: 🤖 MECHANIC CAT — LẮP GUNDAM KIỂU SUPER SENTAI

## [33-friend-eldritch.js](../../js/game/33-friend-eldritch.js) — 339 dòng
- 1: 👁️ FRIEND - ELDRITCH APOCALYPSE (anh thiết kế 11/11)

## [34-lesunshine.js](../../js/game/34-lesunshine.js) — 306 dòng
- 1: ☀️ LESUNSHINE — làm lại 12/11 theo anh
- 49: 🏐 HUSS HUSS HUSS → ĐẬP BÓNG (anh 26/11, meme "in this town everybody goes out partying except me")

## [35-saiyanmarmot-breadcat.js](../../js/game/35-saiyanmarmot-breadcat.js) — 494 dòng
- 1: 🦫 SAIYAN MARMOT — "AAAAAAAH! Power level: through the wall."
- 15: 🍞 BREAD CAT — "The Infinity Cosmic Power" (anh thiết kế 2/11/2026)

## [36-catvader.js](../../js/game/36-catvader.js) — 177 dòng
- 1: ⚔️ CATVADER — THE FORCE: GIỮ ĐẠN GIỮA KHÔNG TRUNG

## [37-ninjacat-catexe.js](../../js/game/37-ninjacat-catexe.js) — 271 dòng
- 1: 🥷 NINJA CAT — "Don't look into its eyes."
- 9: 💻 CAT.EXE — "Cat.exe has stopped working" (anh 23/11)

## [38-bruceleecat.js](../../js/game/38-bruceleecat.js) — 324 dòng
- 1: 🥋 BRUCE LEE CAT (anh 27/11, clip TikTok @igreenscreenthings) — khối KF_* / _kf*

## [39-bibilabu.js](../../js/game/39-bibilabu.js) — 178 dòng
- 1: 🐕🦊 BIBILABU — làm lại 27/11 (anh): HỢP ĐỒNG QUỶ CÁO kiểu Aki Hayakawa (Chainsaw Man), hô "KON!"

## [40-battlecat.js](../../js/game/40-battlecat.js) — 266 dòng
- 1: 🐱 BATTLE CAT — con mèo của game The Battle Cats (LÀM LẠI 03/12, anh: cơ chế TÍNH TIỀN)

## [41-summonercat.js](../../js/game/41-summonercat.js) — 282 dòng
- 1: 📖 SUMMONER CAT (anh 29/11) — tách từ Holy Cat (ảnh mèo Xiêm cầm sách, GPT làm nét)

## [42-normallarry.js](../../js/game/42-normallarry.js) — 307 dòng
- 1: 📺 LARRY — THE NORMAL ONE (anh 07/12)

## [43-maxwell-excalibur.js](../../js/game/43-maxwell-excalibur.js) — 299 dòng
- 1: ⚔️ MAXWELL — EXCALIBUR (anh 07/12)

## [44-gigachadcat-meowl.js](../../js/game/44-gigachadcat-meowl.js) — 142 dòng
- 1: 😼💪 GIGACHAD CAT — mèo mặt người cằm vuông (anh 26/11)
- 20: 🦉 MEOWL (anh 29/11) — ảnh ghép mèo đầu cú 2013 (Weibo), viral lại 2025 với bài "New Soul" tăng tốc

## [45-steve.js](../../js/game/45-steve.js) — 335 dòng
- 2: ⛏️ STEVE (Minecraft, anh 04/12)

## [46-shieldcat.js](../../js/game/46-shieldcat.js) — 231 dòng
- 4: 🛡️ SHIELD CAT (anh 06/12) — mèo cầm kiếm đỏ + khiên gỗ, mặt ngơ rồi GÀO "AAAA" (short youtube.com/shorts/_G0BY9BBwgc, tiếng gốc 3

## [47-san-vo-da.js](../../js/game/47-san-vo-da.js) — 143 dòng
- 1: 🪨 VẾT VỠ SÀN + VIỀN ĐÁ dựng bằng BLENDER (anh 08/12: "sân như làm bằng đá, tác động vật lý vào phải chuẩn"; "vỡ nham nhở, không t

## [48-commandercat.js](../../js/game/48-commandercat.js) — 763 dòng
- 1: 🎖️ COMMANDER CAT — HỒI TƯỞNG CHIẾN TRANH (PTSD) — làm lại 23/11

## [49-ricardo.js](../../js/game/49-ricardo.js) — 321 dòng
- 1: 🕺✨ RICARDO VFX (bản nâng cấp)

## [50-flyingcat.js](../../js/game/50-flyingcat.js) — 698 dòng
- 2: 🦅🛰️ FLYING CAT (làm lại) — 3 VỆ TINH

## [51-chu-meme.js](../../js/game/51-chu-meme.js) — 407 dòng

## [52-clappingcat.js](../../js/game/52-clappingcat.js) — 168 dòng
- 1: 👏 CLAPPING CAT

## [53-evilgary.js](../../js/game/53-evilgary.js) — 597 dòng
- 1: 😈 EVIL GARY

## [54-pianocat-evillarry.js](../../js/game/54-pianocat-evillarry.js) — 2075 dòng
- 1: 🎹 PIANO CAT: chơi Rush E + phân tích cao độ (FFT) để bắn nốt
- 48: 🕯️🐙 EVIL LARRY — NGHI LỄ HIẾN TẾ (anh 20/12: "nâng cấp vfx evil larry, tham khảo hiệu ứng hiến tế trong Cult of the Lamb")

## [55-nen-troi-san.js](../../js/game/55-nen-troi-san.js) — 843 dòng
- 2: 🌌 NỀN TRỜI + 🪨 SÂN ĐÁ LƠ LỬNG (anh dựng lại 30/10, kiểu sân TFT)
- 298: 🪨💥 SÀN VỠ RƠI XUỐNG VŨ TRỤ

## [55b-san-hop.js](../../js/game/55b-san-hop.js) — 161 dòng
- 1: 📦 SÂN HỘP (anh 30/12: "muốn sân có chiều sâu", chọn kiểu lòng chảo + bục dày + bóng đổ, bỏ hành tinh)

## [56-loooongcat.js](../../js/game/56-loooongcat.js) — 247 dòng
- 2: 🐱 LOOOONG CAT — RẮN SĂN MỒI kiểu game Nokia (làm lại 13/11/2026 theo thiết kế của anh)

## [57-angrycat-crunchycat-snoozecat.js](../../js/game/57-angrycat-crunchycat-snoozecat.js) — 199 dòng
- 1: 😾⛓️ ANGRY CAT — MÓC XÍCH KIỂU SCORPION (17/11/2026, anh thiết kế) — khối AC_* / _ac*
- 109: 🥣 CRUNCHY CAT (anh dặn 18/11/2026)
- 190: 😴💭 SNOOZE CAT — GIẤC MƠ (anh dặn 18/11/2026)

## [58-sans.js](../../js/game/58-sans.js) — 1072 dòng
- 1: 💀 SANS - THE UNKNOWN (anh 20/11)

## [59-truoc-fighter.js](../../js/game/59-truoc-fighter.js) — 440 dòng
- 2: Gán VFX từ KHO (VFX Library) cho nhân vật theo TÊN
- 222: Random Tournament: 2 panel 2 bên console (tên giải+season bên trái, info meme→CTA like/sub bên phải)

## [60-fighter.js](../../js/game/60-fighter.js) — 7651 dòng

## [61-san-dau.js](../../js/game/61-san-dau.js) — 221 dòng
- 48: ARENA
- 133: GAME LOOP

## [62-rap-phim.js](../../js/game/62-rap-phim.js) — 404 dòng
- 1: 🎬 MEME CINEMA — RẠP PHIM (xem lại mọi cảnh đã dựng, kể cả bản online)

## [63-vs-intro.js](../../js/game/63-vs-intro.js) — 524 dòng
- 2: VS INTRO

## [64-vong-lap.js](../../js/game/64-vong-lap.js) — 4938 dòng

## [65-random-tournament.js](../../js/game/65-random-tournament.js) — 603 dòng
- 35: 🎲 RANDOM TOURNAMENT (8 nhân vật random, tự chơi tới chung kết)

## [66-team-battle-4way.js](../../js/game/66-team-battle-4way.js) — 320 dòng
- 2: 👥 TEAM BATTLE (3v3, đội nào hết quân thua — thắng thì đấu tiếp với HP hiện tại, không hồi)
- 166: 🥊 4-WAY BATTLE (4 nhân vật đấu tự do, sàn 16:9 to hơn, máu gốc 3000, hộp trợ giúp mỗi 10s)

## [67-setup-roll.js](../../js/game/67-setup-roll.js) — 935 dòng
- 1: 🎛️ SETUP ROLL — chọn trước kết quả quay
- 403: 🐶 THIS IS FINE DOG — CẢ SÀN BỐC CHÁY

## [68-2vs2.js](../../js/game/68-2vs2.js) — 239 dòng
- 2: 👥 2vs2 BATTLE (2 nhân vật/team, cả 2 team đấu CÙNG LÚC quanh 1 chướng ngại vật nhỏ giữa sàn)

## [69-hoat-canh.js](../../js/game/69-hoat-canh.js) — 2536 dòng
- 3: 🎬 CHẾ ĐỘ HOẠT CẢNH (Scene Builder)
- 29: THƯ VIỆN KHỐI CẢNH
- 937: 🧱 ĐẠO CỤ
- 1059: TRẠNG THÁI DIỄN VIÊN TẠI THỜI ĐIỂM t
- 1160: 🖱️ TƯƠNG TÁC KIỂU TRÌNH SỬA SLIDE (Canva / Google Slides)
- 1404: 🎨 NỀN THEO THỜI GIAN
- 1969: VẼ 1 KHUNG HÌNH
- 2049: THƯ VIỆN BÊN TRÁI
- 2104: 🎬 CẢNH MẪU: hoạt cảnh dựng sẵn, bấm 1 phát là có nguyên đoạn
- 2302: TIMELINE
- 2360: THÊM / CHỌN / XOÁ
- 2392: BẢNG THUỘC TÍNH
- 2520: ĐIỀU KHIỂN

## [70-tier-list.js](../../js/game/70-tier-list.js) — 220 dòng
- 3: VÀO / RA CHẾ ĐỘ
- 4: 🏅 TIER LIST: kéo avatar meme vào các hàng S/A/B/C/D (lưu bền qua storage)

## [71-fan-battle.js](../../js/game/71-fan-battle.js) — 437 dòng
- 3: ⭐ FAN BATTLE — VÒNG QUAY MAY MẮN

## [72-fan-service.js](../../js/game/72-fan-service.js) — 147 dòng
- 3: ⭐ FAN SERVICE — NHÂN VẬT CỦA NGƯỜI BÌNH LUẬN

## [73-commenter.js](../../js/game/73-commenter.js) — 689 dòng
- 2: ⭐ COMMENTER BATTLE — đồ dùng chung cho đợt commenter 25/11 (#2–#6)
- 34: 🖼️ đồ vật của commenter (GPT vẽ phông xanh → tách nền), mọi chuyển động + hiệu ứng là code
- 40: 👊 #2 RoxzagVax — tay KHỐI VUÔNG kiểu Roblox (theo ảnh đại diện)
- 85: 🗡️ #3 InaudibleDisc — thanh kiếm ĐEN đúng dáng ảnh đại diện (viền sáng mảnh để nổi trên mọi mặt sàn)

## [73b-commenter-4-5.js](../../js/game/73b-commenter-4-5.js) — 173 dòng
- 1: ⭐ COMMENTER #4 cinarmeydan8407 + #5 Goobythisgoobythatgoobysteak (28/12/2026)

## [74-cuoi.js](../../js/game/74-cuoi.js) — 485 dòng
- 3: 🌬️ THE UNKNOWN GUY — "MUST'VE BEEN THE WIND"
- 48: 🐉 SỰ KIỆN 1: RỒNG BAY NGANG THIÊU SÀN — 200 dmg + burn 20/s trong 3s cho mọi người, riêng The Guy chỉ dính burn
- 110: 📦 SỰ KIỆN 2: VẬT LẠ BAY VÀO TỪ GÓC XA NHẤT — 130-195 dmg ngẫu nhiên (riêng bình máu thì đáp vào
- 227: 🐔 SỰ KIỆN 3: GÀ CHẠY VÀO SÀN 5s RỒI BIẾN MẤT — 45 dmg mỗi va chạm, riêng đụng The Guy thì choáng 1s
- 348: 🌪️ SỰ KIỆN 4: LỐC XOÁY GIỮA SÀN — hút toàn bộ meme vào tâm, xoay 100 dame/s tới khi có người chết
