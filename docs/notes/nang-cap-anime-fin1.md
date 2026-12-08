# NÂNG CẤP ĐỒ HOẠ FINAL 1 — khung đánh anime + chống trượt (anh 08/12/2026)

Anh: "t muốn các cảnh căng ở mỗi fight m nâng cấp hết đồ hoạ lên" · "t muốn các khung hình dạng anime fight vài s ở các cảnh giao tranh chủ chốt"
· "kiểm soát, tránh tình trạng meme bị trượt ở khung nền… t muốn mọi thứ liên kết và nhuần nhuyễn hơn" · duyệt bảng dưới ("làm hết đi").
(Friend pixel KHÔNG sửa: ảnh gốc meme Friend VỐN là pixel art — giữ nguyên, đúng luật ảnh gốc.)

## Luật chống TRƯỢT (áp mọi phim, mọi shot)
- Nguyên nhân đã tìm thấy: shot nền 2D có máy trôi (plate phóng / lia: `zm2`, `cx2`, `zm` theo thời gian) nhưng meme đặt bằng TOẠ ĐỘ MÀN HÌNH (`VW*0.6`, `VH*1.07`, cỡ `VH*0.8`)
  → nền phóng to còn meme đứng yên cỡ cũ = meme trượt trên nền.
- Cách đúng: meme / vật / hiệu ứng mặt đất đặt bằng TOẠ ĐỘ NỀN (`M.X(u)`, `M.Y(v)`, cỡ nhân `M.s`) hoặc ghim bằng `M.pin(x,y,h)` (toạ độ màn hình ở đầu shot → đi theo nền).
  Chỉ meme ĐANG TỰ CHẠY mà máy bám theo (vd Doge lao, máy lia theo) mới được neo theo màn hình — lúc đó NỀN phải trôi đúng ngược hướng chạy.
- Shot 3D (Fin1City, K.sprite / W.actor): meme ở toạ độ thế giới → không trượt theo máy; còn nguy cơ "trượt chân" (ảnh đứng yên mà thân dời đi) → luôn có động tác (nhún bước, bụi chân, nghiêng người) khi dời chỗ.

## Ưu tiên NGUYÊN BẢN (anh 08/12: "hoạt hoạ ưu tiên dùng nguyên bản càng tốt, hạn chế vẽ thêm trừ khi bắt buộc")
- Đoạn anime chỉ dùng ảnh / đồ ĐÃ CÓ trong phim (ảnh tư thế meme, chữ HUH của chiêu, hình phi tiêu, xích…) — đổi màu / viền / bóng / cắt ô, KHÔNG vẽ thêm tư thế, KHÔNG ảnh GPT mới.
- Hình mới bằng code chỉ cho thứ bắt buộc phẳng: vạch tập trung, vệt nhoè, gai va chạm, mảnh vỡ.
- Bài học f1: nhân bản ảnh nhoè (DZ) làm "hàng chục nắm đấm" trông như chó nhỏ bay → dùng vệt smear thay.
- Bài học f2: `panel()` vẽ viền sau khi `fn()` đổi path → phải dựng lại path ô trước khi stroke (lỗi vạch đen chạy khắp khung).

## Đoạn ANIME chèn vào (mỗi trận 1 kiểu riêng, meme = ảnh gốc / bóng ảnh gốc tô 2 màu, không vẽ lại)
| Trận | Chèn ở | Đoạn anime | Trạng thái |
|---|---|---|---|
| Gojo vs Pain `fin1c4` | 10.95 (va nhau mạnh) | 3.5s kiểu JJK: nắm đấm Pain khựng trước Vô hạn (vòng sóng đứng yên), đổi đòn máy xoay vòng, nét nhoè, 2 màu xanh / cam-tím, impact frame đen trắng → bật tách | ✅ Ver 920 (`animeJJK`, AX=10.56 gốc → giây mới 11.59–15.09; module chung `js/fin1-anime.js`) |
| Doge vs Chud `fin1f1` | 35.1 (roi xích vs đấm) | 3s kiểu One Punch: tràng đấm hàng chục bóng nắm đấm, xích đỏ quất xuyên, sét vàng-đen, cú cuối impact frame xích đứt | ✅ Ver 921 (`animeOPM`, AX=38.95 gốc → giây mới 35.68–38.68; vệt đấm = smear từ vai, bỏ bóng DZ vì trông như chó nhỏ bay) |
| Bat vs Pop + Huh `fin1f2` | 21 (chữ HUH đuổi) | 3s kiểu truyện tranh: khung chia ô manga, Bat lộn né giữa chữ HUH chậm, phi tiêu xẻ đôi chữ H, ô vỡ thành vụ nổ | ✅ Ver 922 (`animeComic`, AX=23.49 gốc → giây mới 23.49–26.49, thay cú ném cũ; sau đó +2.411s, phim 38.41s) |
| Ninja vs Berserk `fin1f3` | 37.35 (nhát chém cuối) | 2s iaido: nền trắng phẳng, 2 bóng đen lao qua nhau, 1 vạch đỏ, khựng, rồi mới đứt | ✅ Ver 923 (`animeIai`, AX=T.cut+0.32 gốc → giây mới 37.95–39.95; bóng = ảnh NS + B_SWEEP tô đặc; sau đó +2.001s, phim 50.07s) |
| Chill Guy vs Pain `fin1c6` | 13.2 (né 4 món đồ) | 2.5s chậm kiểu bullet-time: lướt né giữa cột đèn / mảng tường bay chậm, vệt mực, đồ lướt sượt mặt | ✅ Ver 924 (`animeBT`, AX=T.fire+0.31 gốc → giây mới 13.50–16.00; CG gốc + cột đèn / mảnh tường cắt từ FIN_C6_OBJS; phim 31.04s) |
| Kết: Doge vs Catvader `fin1c7` | 18.9 (đấm trường lực) | 3s: nắm đấm Haki ép trường lực đỏ, vết nứt lan từng khung, sét đen, vỡ mảnh kính, impact frame | ✅ Ver 930 (`animeHaki`) |
Kèm: vụ nổ lớn = mô phỏng Blender (`tools/blender/boom_sim.py`): Gojo vs Pain 33.35 (Shinra chạm lãnh địa) + 48.58 (nổ tím) · Bat 24.1 (nổ giữa cầu).

## Đợt 08/12 chiều (anh: domain theo game · thành phố to · vụ nổ như reel Pinterest · Friend dạng 1 như mẫu YouTube mXcMtyzfWhE 0–6s)
- ✅ Ver 925 fin1c4 lãnh địa dựng theo game (mực đen = cửa sổ → hố đen MEW_VOID_BG + đĩa xoáy, Gojo bay vào giữa, tông VOIDTONE).
- ✅ Ver 926 fin1c4 thành phố 8 dãy mỗi bên, dài ±16 km, nhà chắn 2 đầu đại lộ; Shinra khoét hố CR_R=6000 ở tâm, ngoài vành đứng nguyên.
- ✅ Ver 927 fin1c4 vụ nổ: Shinra = vòm trắng góc chim cao (giãn ×4, bỏ 2 khung đỏ/âm bản T.sh khỏi IMP vì giãn ra thành 0,56s trắng) · điểm tụ = nấm lửa SIMF cỡ BSZ=48000 + lõi rực cam trắng + vòng sóng ngang, máy trong thành phố · nổ tím = VFX_BOOM_SIM_PURPLE vẽ 2 nửa (nửa dưới lật, tối) thành khối cầu giữa trời, máy giun lùi + ngẩng (shot riêng T.boom→T.rest2).
- ✅ Ver 928 fin1c7 Friend: ảnh FIN_FRIEND_FORM1.png (FE_FORM_1 ×4 điểm ảnh, bỏ viền trắng, KHÔNG mắt → frEyes tắt) · trời đứng yên nứt → cận Doge / Chill Guy ngước nhìn (lookUp, tông redB) → toàn rộng Friend hạ như thiên thạch qua khe mây tách đôi (skyUp có part / pa / behind).
- ✅ Ver 930 fin1c7: anime ĐÁNH LÉN 2.2s (AX2=T.stab+0.6: khựng trắng đen chỉ kiếm đỏ → thời gian ngừng → Catvader trong bóng tối chỉ lộ mắt) + anime Doge vs Catvader 3s (AX=T.crack+0.05: nắm đấm Haki ép trường lực, nứt lan, cận Catvader sau kính nứt, 2 bóng đen nền đỏ). Ver 931 kiếm laze dày ×1.8 (anh: "lưỡi kiếm bé thế").
- ✅ Ver 932 đã XUẤT LẠI video f2, f3, c6, c4, c7 + phát hành video/films.json.

## Soát trượt đã làm / còn
- ✅ fin1c7 đã sửa (`M.pin` trong plateView): Pain thở (T.a1), Gojo tụ cầu (T.a3), Catvader sau lưng Gojo (T.split), Catvader lộ diện (T.reveal), Friend toàn cảnh (T.wide). fin1f1 đã sửa (`camZoom`: phóng cả khung): 6.8 bụi cây, 24.1 Chud, 25.3 + 28.4 ba toà nhà. CHƯA chụp soát.
- Còn soát: fin1f1 (bg cover zoom theo shot), fin1 c1–c3, fin1c5, fin1f2/f3/c4/c6 (3D: soát trượt chân).

## RAM
08/12 máy chỉ trống ~3 GB (Chrome của anh ~2.4 GB). Blender bake + chụp / xuất phim: chạy từng việc, lưới nhỏ trước, ram-guard 2500 MB.
