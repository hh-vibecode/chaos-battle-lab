# Kế hoạch cảnh 1G theo khuôn 4 KHỐI (anh 18/12 tối): mỗi phần 10s Kling 4.5 CHỈ ẢNH ĐẦU, tối đa 2 nhân vật,
# ảnh đầu thể hiện rõ style + nhân vật. Ghi câu lệnh Việt (anh soát) + Anh (gửi Kling) ra out/fin2-1fg/c1g/v2/ và kh_f2-1g_v2.json (đưa Lab).
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', 'c1g', 'v2'); os.makedirs(D, exist_ok=True)

# ---------- khối chung ----------
def glob_en(mood, accent, light_extra='', solo=False):
    return ("[GLOBAL VISUAL DIRECTION]\n"
        f"@image_1 is the first frame and shows the exact art style and the characters to follow. One continuous 10-second 2D hand-drawn Japanese TV action anime sequence with hard cuts, {mood}, 16:9.\n"
        "LOOK: exactly the drawing style of @image_1 — bold black ink outlines, flat cel shading with hard two-tone shadows, big solid black masses, few lines on bodies, "
        "effects drawn as flat graphic shapes with ink outlines, smear frames and speed lines on fast moves, sakuga-style choreography. "
        f"Palette: blood-red sky with black clouds, dark purple ruined city, black and white; {accent}.\n"
        f"LIGHT: the main light in every shot is the white-lavender glare of the beam coming from the NORTH end of the avenue{light_extra}.\n"
        "MOTION: weighty impacts with real inertia — an anticipation frame before every hit, follow-through after it, a short hit-stop on contact, gravity pulls debris down, "
        "dust and debris dispersion on every impact; normal real-time speed, slight slow-motion only on the decisive moment.\n"
        "CAMERA & CONTINUITY: the camera is always moving; handheld shake on impact, hard cuts between beats; no morphing, every character keeps the same design in every shot.\n"
        + ("SCREEN DIRECTION: the beam comes from far NORTH down the avenue; the giant stands in the middle of the avenue; no monster is visible, only its beam. In side views north is screen-left.\n" if solo else
        "SCREEN DIRECTION: a black monster far NORTH at the end of the long ruined avenue fires a beam SOUTH down the avenue; the muscular man stands in the middle of the avenue; "
        "the chained dog is SOUTH behind him. In side views north is screen-left.\n"))

def glob_vi(mood, accent, light_extra='', solo=False):
    return ("[ĐỊNH HƯỚNG HÌNH ẢNH]\n"
        f"@image_1 là khung đầu, thể hiện đúng nét vẽ và các nhân vật cần bám theo. Một chuỗi anime hành động 2D vẽ tay kiểu TV Nhật liền mạch 10 giây, có cắt cảnh, {mood}, khung 16:9.\n"
        "NÉT: đúng nét của @image_1 — viền mực đen đậm, tô mảng phẳng bóng 2 tông cứng, mảng đen lớn, ít nét trên thân, hiệu ứng vẽ thành mảng phẳng có viền mực, "
        "khung nhoè + vạch tốc độ khi chuyển động nhanh, biên đạo kiểu sakuga. "
        f"Bảng màu: trời đỏ máu mây đen, thành phố đổ nát tím sẫm, đen và trắng; {accent}.\n"
        f"ÁNH SÁNG: mọi cảnh, nguồn sáng chính là ánh trắng tím nhạt của tia từ đầu BẮC đại lộ{light_extra}.\n"
        "CHUYỂN ĐỘNG: va chạm có sức nặng, có quán tính — có khung lấy đà trước mỗi cú, có đà theo sau cú, khựng ngắn lúc chạm, trọng lực kéo mảnh vỡ rơi xuống, "
        "bụi và mảnh vỡ văng ra ở mỗi cú chạm; tốc độ thật, chỉ chậm nhẹ đúng khoảnh khắc quyết định.\n"
        "MÁY QUAY & LIỀN MẠCH: máy luôn chuyển động; rung tay khi va chạm, cắt cứng giữa các nhịp; không biến dạng, mỗi nhân vật giữ nguyên tạo hình ở mọi cảnh.\n"
        + ("BẢN ĐỒ: tia đến từ xa phía BẮC dọc đại lộ; người khổng lồ đứng giữa đại lộ; không thấy con quái, chỉ thấy tia. Cảnh nhìn ngang thì bắc = bên trái màn hình.\n" if solo else
        "BẢN ĐỒ: con quái đen ở xa phía BẮC cuối đại lộ bắn tia về NAM dọc đại lộ; người cơ bắp đứng giữa đại lộ; chú chó bị xích ở phía NAM sau lưng anh. Cảnh nhìn ngang thì bắc = bên trái màn hình.\n"))

C_EN = {
 'dog': "- THE CHAINED DOG: orange-tan head, long blunt snout with a big black nose tip, two tall upright ears, angry frown, light grey knit sweater, pale blue rolled-up jeans, red and white sneakers, tall slim body; heavy iron chains wrap his body and pull both arms out to the sides. He stays chained in place the whole time.",
 'man': "- THE MUSCULAR MAN: very muscular, bare chest, short dark swept-back hair, short dark beard, strong square jaw, calm cold eyes, dark grey jeans, black boots; strictly black, white and grey colours; always calm.",
 'xuong': "- THE GIANT SKELETON (the same man transforming): a gigantic white bone skeleton taller than the buildings, hugely wide shoulders, a small skull that still has his short dark swept-back hair and short dark beard; white steam pours off it nonstop. It turns into THE MUSCLE GIANT: red skinless muscle bundles with pale cream tendon bands, hugely swollen shoulders, chest and arms, the same small head with hair and beard.",
 'co': "- THE MUSCLE GIANT (the same man transforming): red skinless muscle bundles with pale cream tendon bands, hugely swollen shoulders, chest and arms, small head with short dark swept-back hair and short dark beard, steam pouring off the shoulders. It turns into THE COLOSSUS: grey skin drawn in black-and-white ink covers everything, dark grey jeans and black boots, never red again.",
 'to': "- THE COLOSSUS (the same man, final form): taller than the clouds, hugely swollen back, shoulders, chest and arms, a small head with short dark swept-back hair and short dark beard, normal grey skin drawn in black-and-white ink, dark grey jeans, black boots, white steam pouring off his shoulders. Never red, never skinless.",
}
C_VI = {
 'dog': "- CHÚ CHÓ BỊ XÍCH: đầu cam vàng, mõm dài tù, chóp mũi đen to, hai tai dựng cao, mặt cau có, áo len xám nhạt, quần jean xanh nhạt xắn gấu, giày đỏ trắng, dáng cao gầy; xích sắt nặng quấn quanh người kéo dang hai tay sang hai bên. Đứng yên bị xích suốt cảnh.",
 'man': "- NGƯỜI CƠ BẮP: rất cơ bắp, cởi trần, tóc đen ngắn vuốt ngược, râu đen ngắn, hàm vuông, mắt bình thản lạnh lùng, quần jean xám đậm, bốt đen; chỉ đen, trắng, xám; luôn bình thản.",
 'xuong': "- BỘ XƯƠNG KHỔNG LỒ (chính anh ta đang biến thân): bộ xương trắng khổng lồ cao hơn nhà, vai cực rộng, hộp sọ nhỏ vẫn còn tóc đen vuốt ngược + râu ngắn; khói trắng phụt ra liên tục. Biến thành NGƯỜI CƠ KHỔNG LỒ: bó cơ đỏ không da, dải gân màu kem, vai / ngực / tay phình to, vẫn cái đầu nhỏ có tóc + râu.",
 'co': "- NGƯỜI CƠ KHỔNG LỒ (chính anh ta đang biến thân): bó cơ đỏ không da, dải gân màu kem, vai / ngực / tay phình to, đầu nhỏ tóc đen vuốt ngược + râu ngắn, khói bốc từ vai. Biến thành NGƯỜI KHỔNG LỒ: da xám vẽ mực đen trắng phủ kín, quần jean xám đậm, bốt đen, không đỏ nữa.",
 'to': "- NGƯỜI KHỔNG LỒ (chính anh ta, dạng cuối): cao hơn mây, lưng / vai / ngực / tay phình cực to, đầu nhỏ tóc đen vuốt ngược + râu đen ngắn, da xám thường vẽ mực đen trắng, quần jean xám đậm, bốt đen, khói trắng bốc từ vai. Không bao giờ đỏ, không bao giờ mất da.",
}
BEAM_EN = "EFFECT — THE BEAM: blinding white core, pale lavender inside, long black ink streaks, blood-red glowing edge, as wide as a city block. Never pink, never blue."
BEAM_VI = "HIỆU ỨNG — TIA: lõi trắng chói, bên trong tím oải hương nhạt, vệt mực đen dài, viền đỏ máu phát sáng, rộng bằng cả dãy phố. Không hồng, không xanh."
SET_EN = "ENVIRONMENT: one long straight ruined avenue with white centre dashes, broken purple buildings on both sides, cracked asphalt, rubble; blood-red sky with black clouds. Nothing else."
SET_VI = "BỐI CẢNH: một đại lộ dài thẳng đổ nát có vạch giữa trắng, nhà tím vỡ hai bên, mặt đường nứt, gạch đá; trời đỏ máu mây đen. Không thêm gì khác."
EXC_EN = "EXCLUDE: no 3D render, no photoreal texture, no text, no subtitles, no extra characters, no face change."
EXC_VI = "LOẠI TRỪ: không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt."

def lock_en(keys, only, extra=''):
    return "[CHARACTER LOCK] (copy exactly from @image_1, never redesign them, same face and outfit in every shot)\n" + "\n".join(C_EN[k] for k in keys) + f"\n{only}\n{SET_EN}\n{BEAM_EN}" + (f"\n{extra}" if extra else '') + "\n"
def lock_vi(keys, only, extra=''):
    return "[KHOÁ NHÂN VẬT] (chép đúng @image_1, không vẽ lại, cùng mặt cùng đồ ở mọi cảnh)\n" + "\n".join(C_VI[k] for k in keys) + f"\n{only}\n{SET_VI}\n{BEAM_VI}" + (f"\n{extra}" if extra else '') + "\n"

# ---------- 5 phần ----------
P = []
P.append(dict(so='C1', ten='Chắn đường + cắn tay + sét', anh='mg-10', video='clip-c1', tt='xong', nv=['man', 'dog'],
 ghi="Clip cũ anh đã OK (câu lệnh kiểu cũ). Câu lệnh 4 khối dưới đây để làm lại NẾU anh muốn sửa mặt trôi giây 5–7. Ảnh đầu n10 KHÔNG đạt luật mới (Gigachad quay lưng, không thấy mặt) → làm lại thì vẽ ảnh đầu mới thấy rõ mặt.",
 mood_en='tense and powerful', mood_vi='căng và mạnh',
 acc_en='golden yellow only for the lightning', acc_vi='vàng kim CHỈ cho tia sét',
 only_en="Only these two characters. The black monster stays a tiny far silhouette at the end of the avenue.",
 only_vi="Chỉ 2 nhân vật này. Con quái đen chỉ là bóng bé xíu ở cuối đại lộ.",
 fx_en="EFFECT — THE LIGHTNING: golden-yellow branching bolts, the only yellow in the film.", fx_vi="HIỆU ỨNG — SÉT: tia sét vàng kim phân nhánh, màu vàng duy nhất trong phim.",
 tl_en=[
  "0.0–2.0s: exactly the camera of @image_1, low behind the chained dog. ACTION: the muscular man slides in on his boots with a long dust trail and stops on the centre line a few metres ahead of the dog, his right boot SLAMS down and the asphalt cracks. CAMERA: slight push in, shake on the stomp.",
  "2.0–3.5s: hard cut, camera lying on the asphalt. ACTION: extreme close-up of his black boot planted on the cracked road, spider-web cracks spreading, small debris jumping. CAMERA: slow push toward the boot. FX: the beam glare from far ahead throws long shadows toward the camera.",
  "3.5–5.0s: hard cut, extreme close-up of ONE eye of the muscular man (same face: short dark swept-back hair, short dark beard). ACTION: calm, cold, he does not blink; the beam's reflection in his iris grows bigger. CAMERA: slow push into the iris. FX: hair whipping in the pressure wind.",
  "5.0–7.0s: hard cut, medium close-up, front three-quarter view of the muscular man (same face: short dark swept-back hair, short dark beard, square jaw, calm eyes). ACTION: he calmly raises his clenched fist and sets his teeth against the side of it, a transformation ritual gesture, no blood. CAMERA: slow orbit around his face. FX: white beam light on his face from behind the camera.",
  "7.0–8.5s: hard cut, extreme high angle straight down over the avenue (north at the top). ACTION: his tiny figure in the middle of the road; a gigantic column of golden-yellow lightning strikes exactly on him. CAMERA: still, then hard shake on the strike.",
  "8.5–10.0s: the lightning impact. ACTION: one blinding golden-white flash frame, branching golden bolts, rings of dust blasting across the rooftops, the spot swallowed by golden light and white steam. CAMERA: shake, slow rise upward.",
 ],
 tl_vi=[
  "0.0–2.0s: đúng góc máy @image_1, thấp sau lưng chú chó bị xích. HÀNH ĐỘNG: người cơ bắp trượt vào trên đôi bốt kéo vệt bụi dài, dừng trên vạch giữa cách chú chó vài mét về phía trước, bốt phải ĐẠP ẦM xuống, mặt đường nứt. MÁY: đẩy nhẹ vào, rung lúc đạp.",
  "2.0–3.5s: cắt, máy nằm sát mặt đường. HÀNH ĐỘNG: cực cận chiếc bốt đen trên mặt đường nứt, vết nứt mạng nhện lan ra, đá vụn nảy lên. MÁY: đẩy chậm về phía bốt. HIỆU ỨNG: ánh tia từ xa hắt bóng dài về phía máy.",
  "3.5–5.0s: cắt, cực cận MỘT mắt người cơ bắp (đúng mặt: tóc đen vuốt ngược, râu ngắn). HÀNH ĐỘNG: bình thản, lạnh, không chớp; ánh tia phản chiếu trong tròng mắt to dần. MÁY: đẩy chậm vào tròng mắt. HIỆU ỨNG: tóc bay trong gió áp suất.",
  "5.0–7.0s: cắt, cận trung, chéo 3/4 trước mặt người cơ bắp (đúng mặt: tóc đen vuốt ngược, râu ngắn, hàm vuông, mắt bình thản). HÀNH ĐỘNG: thong thả đưa nắm tay lên, răng cắn vào cạnh nắm tay, cử chỉ biến thân, không máu. MÁY: xoay chậm quanh mặt. HIỆU ỨNG: ánh tia trắng hắt lên mặt từ phía sau máy.",
  "7.0–8.5s: cắt, trên cao nhìn thẳng xuống đại lộ (bắc ở mép trên). HÀNH ĐỘNG: anh bé xíu giữa đường; cột sét vàng kim khổng lồ giáng đúng chỗ anh. MÁY: đứng yên, rung mạnh lúc sét đánh.",
  "8.5–10.0s: sét chạm. HÀNH ĐỘNG: 1 khung loé trắng vàng chói, sét vàng phân nhánh, vòng bụi toả qua mái nhà, chỗ đó chìm trong ánh vàng + khói trắng. MÁY: rung, nâng chậm lên.",
 ],
 snd_en="SOUND: boot skid on gravel then a heavy stomp with asphalt crack at 1.8s; low rumble of the approaching beam throughout; howling pressure wind on the eye close-up; sharp electric crackle at 7s; deafening thunder crack with heavy bass impact at 8.5s.",
 snd_vi="TIẾNG: bốt trượt trên sỏi rồi đạp ầm + mặt đường nứt ở 1.8s; tiếng tia ầm ì đang lao tới suốt clip; gió áp suất rít ở cận mắt; lách tách điện ở 7s; sét nổ đinh tai, trầm nặng ở 8.5s.",
))
P.append(dict(so='C2', ten='Bộ xương → mọc cơ', anh='mg-20', tt='cho', nv=['xuong'],
 ghi="Ảnh đầu n20: thấy rõ cả bộ xương + đầu còn tóc, râu, nét phim rõ → đạt. 1 nhân vật (đang biến thân). Thay ảnh đầu n18 cũ (chỉ thấy cánh tay). Clip phần 2 cũ đã gửi fal (câu lệnh kiểu cũ, ảnh đầu n18) vẫn lấy về được miễn phí để so.",
 mood_en='heavy, monstrous and awe-inspiring', mood_vi='nặng nề, quái dị, choáng ngợp',
 acc_en='red only for the muscle', acc_vi='đỏ chỉ cho bó cơ',
 light_en=', plus the white steam glowing around the giant', light_vi=', thêm khói trắng sáng quanh người khổng lồ',
 only_en="Only this one character. The chained dog and the black monster are not in this sequence.",
 only_vi="Chỉ 1 nhân vật này. Chú chó và con quái không xuất hiện trong lần này.",
 tl_en=[
  "0.0–2.0s: exactly the camera of @image_1. ACTION: the giant skeleton, half-crouched in the column of white steam where the lightning struck, slowly straightens up, bones creaking, steam pouring off. CAMERA: slow push in from a low angle.",
  "2.0–4.0s: hard cut, rooftop level. ACTION: the skeletal right hand rises (anticipation), then SLAMS down and crushes a rooftop, concrete bursting, debris falling. CAMERA: low at the rooftop edge, hard shake on the impact.",
  "4.0–5.5s: hard cut, close-up of the skull (it keeps the short dark swept-back hair and short beard). ACTION: jaw clenched, thin red fibres sprout between the bones of the face and neck. CAMERA: slow push in.",
  "5.5–8.0s: hard cut, worm's-eye full body. ACTION: red muscle bundles and pale cream tendon bands crawl up from the feet over the bones, wrapping the legs, the ribs and the arms. CAMERA: slow tilt up from the feet to the chest. FX: steam blasting off nonstop.",
  "8.0–10.0s: hard cut, medium wide front view. ACTION: the muscle closes over the chest and the last of the skull; he is now THE MUSCLE GIANT and throws his head back, steam exploding off him. CAMERA: fast push in, shake.",
 ],
 tl_vi=[
  "0.0–2.0s: đúng góc máy @image_1. HÀNH ĐỘNG: bộ xương khổng lồ đang khom trong cột khói trắng nơi sét đánh, từ từ đứng thẳng dậy, xương kêu răng rắc, khói phụt ra. MÁY: đẩy chậm vào từ góc thấp.",
  "2.0–4.0s: cắt, ngang mái nhà. HÀNH ĐỘNG: bàn tay xương phải nhấc lên (lấy đà) rồi ĐẬP xuống bóp nát một mái nhà, bê tông nổ tung, mảnh vỡ rơi. MÁY: thấp sát mép mái, rung mạnh lúc chạm.",
  "4.0–5.5s: cắt, cận hộp sọ (vẫn còn tóc đen vuốt ngược + râu ngắn). HÀNH ĐỘNG: hàm nghiến, sợi đỏ mảnh mọc ra giữa xương mặt và cổ. MÁY: đẩy chậm vào.",
  "5.5–8.0s: cắt, góc ngước toàn thân. HÀNH ĐỘNG: bó cơ đỏ và dải gân kem bò từ chân lên phủ xương, quấn chân, sườn, tay. MÁY: lia chậm từ chân lên ngực. HIỆU ỨNG: khói phụt liên tục.",
  "8.0–10.0s: cắt, trung cảnh rộng chính diện. HÀNH ĐỘNG: cơ khép kín ngực và phần sọ cuối cùng; anh thành NGƯỜI CƠ KHỔNG LỒ, ngửa đầu ra sau, khói nổ tung quanh người. MÁY: đẩy nhanh vào, rung.",
 ],
 snd_en="SOUND: deep steam hiss throughout; bones creaking and grinding; concrete crushing with a heavy bass impact at 3s; wet stretching and tearing sounds of muscle growing from 5.5s; a steam blast at 9s.",
 snd_vi="TIẾNG: khói rít trầm suốt clip; xương kêu răng rắc, nghiến; bê tông vỡ nát + cú trầm nặng ở 3s; tiếng cơ kéo căng, xé ướt từ 5.5s; khói nổ phụt ở 9s.",
))
P.append(dict(so='C3', ten='Cơ → phủ da, thành người khổng lồ', anh='mg-21', tt='cho', nv=['co'],
 ghi="Ảnh đầu n21: người cơ đỏ rõ mặt, rõ nét → đạt. Nếu khung cuối clip C2 ra đúng dạng cơ này + nét đẹp thì dùng khung cuối C2 thay (kling.js --noi-tu). 1 nhân vật.",
 mood_en='powerful and awe-inspiring', mood_vi='mạnh mẽ, choáng ngợp',
 acc_en='red only for the muscle before the skin covers it', acc_vi='đỏ chỉ cho bó cơ trước khi da phủ kín',
 light_en=', plus the white steam glowing around the giant', light_vi=', thêm khói trắng sáng quanh người khổng lồ',
 only_en="Only this one character. The chained dog and the black monster are not in this sequence.",
 only_vi="Chỉ 1 nhân vật này. Chú chó và con quái không xuất hiện trong lần này.",
 tl_en=[
  "0.0–2.0s: exactly the camera of @image_1. ACTION: the muscle giant stands half-crouched, breathing heavily, his huge shoulders rising and falling, steam pouring off. CAMERA: slow orbit to the right.",
  "2.0–4.5s: hard cut, close-up of his huge forearm and fist. ACTION: grey skin floods over the red muscle from the wrist up like ink spreading, his fingers clench hard. CAMERA: follows along the arm toward the shoulder.",
  "4.5–6.5s: hard cut, low angle on the legs. ACTION: the steam clears from his legs, showing grey skin, dark grey jeans and black boots; one boot shifts and cracks the street. CAMERA: slow tilt up, shake on the boot.",
  "6.5–8.5s: hard cut, medium close-up, three-quarter front of his face. ACTION: the skin closes over the last red on his face, it is the muscular man's calm face (short dark swept-back hair, short dark beard, square jaw), his eyes open coldly. CAMERA: slow push in.",
  "8.5–10.0s: hard cut, wide worm's-eye from the street far below. ACTION: THE COLOSSUS stands fully upright, upper body hugely swollen, clouds crossing at his chest, buildings only reaching his ankles. CAMERA: slow tilt up, then hold.",
 ],
 tl_vi=[
  "0.0–2.0s: đúng góc máy @image_1. HÀNH ĐỘNG: người cơ khổng lồ đứng khom, thở nặng, đôi vai to nhô lên hạ xuống, khói phụt ra. MÁY: xoay chậm sang phải.",
  "2.0–4.5s: cắt, cận cẳng tay + nắm đấm khổng lồ. HÀNH ĐỘNG: da xám tràn lên phủ cơ đỏ từ cổ tay lên như mực loang, ngón tay siết chặt. MÁY: chạy dọc cánh tay về phía vai.",
  "4.5–6.5s: cắt, góc thấp vào hai chân. HÀNH ĐỘNG: khói tan khỏi chân, lộ da xám, quần jean xám đậm và bốt đen; một chiếc bốt nhích làm nứt mặt đường. MÁY: lia chậm lên, rung lúc bốt nhích.",
  "6.5–8.5s: cắt, cận trung, chéo 3/4 trước mặt. HÀNH ĐỘNG: da phủ nốt phần đỏ cuối trên mặt, đúng khuôn mặt bình thản của người cơ bắp (tóc đen vuốt ngược, râu ngắn, hàm vuông), mắt mở ra lạnh lùng. MÁY: đẩy chậm vào.",
  "8.5–10.0s: cắt, góc ngước rộng từ mặt đường rất xa phía dưới. HÀNH ĐỘNG: NGƯỜI KHỔNG LỒ đứng thẳng hẳn, thân trên phình cực to, mây cắt ngang ngực, nhà chỉ tới mắt cá. MÁY: lia chậm lên rồi giữ.",
 ],
 snd_en="SOUND: steam hiss; a deep stretching rumble while the skin spreads; slow deep bass thumps like a giant heartbeat; a heavy footstep crack at 5.5s; wind roaring around his body at 9s.",
 snd_vi="TIẾNG: khói rít; tiếng trầm kéo căng khi da lan; tiếng thịch trầm chậm như tim khổng lồ; bốt nứt đường nặng ở 5.5s; gió gầm quanh thân ở 9s.",
))
P.append(dict(so='C4', ten='Tầm vóc: chú chó giữa hai chân, đưa tay chắn', anh='mg-23', tt='cho', nv=['to', 'dog'],
 ghi="Ảnh đầu n23 CHƯA ĐẠT luật 2 nhân vật: có con quái Friend to ở cuối đường → cần GPT sửa đúng 1 chỗ (bỏ Friend, chỉ còn ánh tia lao tới ở cuối đường) trước khi chạy. Chú chó + người khổng lồ thấy rõ dáng, màu.",
 mood_en='epic and tense', mood_vi='hoành tráng, căng',
 acc_en='no other accent colour', acc_vi='không màu nhấn nào khác',
 only_en="Only these two characters. No monster is visible, only the beam's light at the far end of the avenue.",
 only_vi="Chỉ 2 nhân vật này. Không thấy con quái, chỉ thấy ánh tia ở cuối đại lộ.",
 tl_en=[
  "0.0–2.5s: exactly the camera of @image_1, low behind the small chained dog standing between the colossal boots. ACTION: the beam's light at the far end of the avenue swells and rushes closer, the chains rattle, the dog looks up. CAMERA: slow push in over the dog's head.",
  "2.5–5.0s: hard cut, the camera tilts up along the back of THE COLOSSUS (same small head, short dark hair and beard, grey skin, dark jeans). ACTION: he plants his boots wider, the street cracking under his heels. CAMERA: continuous tilt up from the boots to his shoulders, clouds crossing at his chest.",
  "5.0–7.0s: hard cut, wide side view, north on the left. ACTION: the tiny chained dog stands between the colossal boots, the beam rushing in from the left and lighting the whole avenue. CAMERA: slow dolly to the right, shake from the pressure wind.",
  "7.0–10.0s: hard cut, high angle from behind the colossus's shoulder looking up the avenue. ACTION: he thrusts both open palms forward toward the beam (anticipation, then the push), steam blasting back off his arms; the head of the beam rushes in until it is almost touching his palms. CAMERA: fast push in over his shoulder, shake.",
 ],
 tl_vi=[
  "0.0–2.5s: đúng góc máy @image_1, thấp sau lưng chú chó bị xích bé nhỏ đứng giữa hai chiếc bốt khổng lồ. HÀNH ĐỘNG: ánh tia ở cuối đại lộ phình to lao gần lại, xích rung lách cách, chú chó ngước lên. MÁY: đẩy chậm qua đầu chú chó.",
  "2.5–5.0s: cắt, máy lia dọc lưng NGƯỜI KHỔNG LỒ (đúng đầu nhỏ, tóc đen + râu ngắn, da xám, quần jean đậm). HÀNH ĐỘNG: anh đặt hai bốt rộng ra, mặt đường nứt dưới gót. MÁY: lia liền từ bốt lên vai, mây cắt ngang ngực.",
  "5.0–7.0s: cắt, toàn cảnh nhìn ngang, bắc bên trái. HÀNH ĐỘNG: chú chó bị xích bé xíu đứng giữa hai chiếc bốt khổng lồ, tia lao tới từ bên trái rọi sáng cả đại lộ. MÁY: trượt chậm sang phải, rung vì gió áp suất.",
  "7.0–10.0s: cắt, trên cao sau vai người khổng lồ nhìn dọc đại lộ. HÀNH ĐỘNG: anh đẩy thẳng hai lòng bàn tay về phía tia (lấy đà rồi đẩy), khói phụt ngược từ hai cánh tay; đầu tia lao tới gần chạm lòng bàn tay. MÁY: đẩy nhanh qua vai, rung.",
 ],
 snd_en="SOUND: the beam's roar growing louder the whole time; chains rattling at 1s; asphalt cracking under his heels at 3.5s; howling pressure wind from 5s; a steam blast off his arms at 8s.",
 snd_vi="TIẾNG: tiếng tia gầm to dần suốt clip; xích lách cách ở 1s; mặt đường nứt dưới gót ở 3.5s; gió áp suất rít từ 5s; khói phụt từ hai tay ở 8s.",
))
P.append(dict(so='C5', ten='Đỡ tia: xẻ đôi, dang tay, ánh sáng nuốt trọn', anh='mg-34', video='clip-thu', tt='cho', nv=['to'],
 ghi="Ảnh đầu n34 (sửa từ khung Titan anh duyệt 17/12): người khổng lồ quay lưng về máy, tia chưa chạm, nét rõ → đạt. 1 nhân vật + tia. Dựa trên clip thử 8s (đã sống động), thêm luật màu tia + quay lưng + ánh sáng nuốt trọn người rồi mới hết.",
 mood_en='fast, overwhelming and powerful', mood_vi='nhanh, áp đảo, mạnh',
 acc_en='no other accent colour', acc_vi='không màu nhấn nào khác',
 only_en="Only this one character, always with his BACK to the camera. The black monster that fired the beam stays tiny and far away.",
 only_vi="Chỉ 1 nhân vật này, luôn QUAY LƯNG về máy. Con quái bắn tia chỉ bé xíu ở rất xa.",
 tl_en=[
  "0.0–1.5s: exactly the camera of @image_1, high behind the colossus. ACTION: the beam rushes in from the far upper right and swells enormously; he braces, both open palms raised toward it, steam blasting off his shoulders. CAMERA: fast push in over his shoulder.",
  "1.5–3.0s: hard cut, extreme close-up of his two huge open palms seen from behind. ACTION: the blinding beam SLAMS into them: one inverted black-and-white impact frame, a shockwave ring bursts outward, his fingers strain. CAMERA: hard shake, hit-stop on contact.",
  "3.0–5.0s: hard cut, back to the high angle behind him. ACTION: the beam RIPS IN TWO at his palms, the two halves tear past his left and right sides, the ground below boils and cracks, rocks fly up. CAMERA: strong shake, slow push.",
  "5.0–7.0s: hard cut, low worm's-eye from the street far below, behind his heels. ACTION: the colossus between the two roaring rivers of light, a band of clouds at his chest; he plants his boots and pushes, the street cracking under his heels. CAMERA: slow tilt up.",
  "7.0–10.0s: hard cut, wide from behind him. ACTION: he spreads both arms wide and takes the full force; the light swells until it completely SWALLOWS his whole body, then the screen becomes a total white-out with only black debris silhouettes. CAMERA: slow pull back, then hold on white.",
 ],
 tl_vi=[
  "0.0–1.5s: đúng góc máy @image_1, trên cao sau lưng người khổng lồ. HÀNH ĐỘNG: tia lao tới từ xa góc trên phải, phình cực to; anh gồng người, hai lòng bàn tay giơ về phía tia, khói phụt từ vai. MÁY: đẩy nhanh qua vai.",
  "1.5–3.0s: cắt, cực cận hai lòng bàn tay khổng lồ nhìn từ sau. HÀNH ĐỘNG: tia chói ĐẬP vào tay: 1 khung âm bản đen trắng, vòng xung kích nổ ra, ngón tay gồng căng. MÁY: rung mạnh, khựng lúc chạm.",
  "3.0–5.0s: cắt, về góc cao sau lưng. HÀNH ĐỘNG: tia RÁCH ĐÔI tại lòng bàn tay, hai nửa sượt qua hai bên trái phải, mặt đất bên dưới sôi và nứt, đá bay lên. MÁY: rung mạnh, đẩy chậm.",
  "5.0–7.0s: cắt, góc ngước từ mặt đường rất xa, sau gót chân. HÀNH ĐỘNG: người khổng lồ giữa hai dòng sáng gầm rú, dải mây ngang ngực; anh ghìm bốt đẩy tới, mặt đường nứt dưới gót. MÁY: lia chậm lên.",
  "7.0–10.0s: cắt, toàn cảnh sau lưng. HÀNH ĐỘNG: anh dang rộng hai tay đỡ trọn; ánh sáng phình lên NUỐT TRỌN cả người anh, rồi cả màn trắng xoá chỉ còn bóng đen mảnh vụn. MÁY: lùi chậm ra, giữ trên màn trắng.",
 ],
 snd_en="SOUND: the beam's deafening roar; a massive bass impact with a sharp crack at 1.5s; tearing hiss of the split beam from 3s; ground rumbling and rocks clattering; everything rising into one bright roaring rush, then a sudden silence on the white-out at 9.5s.",
 snd_vi="TIẾNG: tiếng tia gầm đinh tai; cú trầm cực nặng + tiếng nứt chát ở 1.5s; tiếng rít xé của tia bị chẻ từ 3s; đất rền, đá lách cách; tất cả dâng thành một luồng gầm sáng, rồi lặng phắt khi trắng xoá ở 9.5s.",
))

kh = []
for p in P:
    en = (glob_en(p['mood_en'], p['acc_en'], p.get('light_en', ''), p['so'] != 'C1') + "\n" + lock_en(p['nv'], p['only_en'], p.get('fx_en', '')) + "\n[TIMESTAMPED CHOREOGRAPHY]\n" + "\n".join(p['tl_en'])
          + "\n\n[SOUND & EXCLUSION]\n" + p['snd_en'] + " Sound effects only. No music, no voice, no dialogue, no singing.\n" + EXC_EN + "\n")
    vi = (glob_vi(p['mood_vi'], p['acc_vi'], p.get('light_vi', ''), p['so'] != 'C1') + "\n" + lock_vi(p['nv'], p['only_vi'], p.get('fx_vi', '')) + "\n[KỊCH BẢN THEO GIÂY]\n" + "\n".join(p['tl_vi'])
          + "\n\n[TIẾNG & LOẠI TRỪ]\n" + p['snd_vi'] + " Chỉ tiếng hiệu ứng. Không nhạc, không giọng, không thoại, không hát.\n" + EXC_VI + "\n")
    open(f"{D}/{p['so']}.en.txt", 'w', encoding='utf-8').write(en)
    open(f"{D}/{p['so']}.vi.txt", 'w', encoding='utf-8').write(vi)
    kh.append({'so': p['so'], 'ten': p['ten'], 'giay': 10, 'nhip': 'nhịp 24 hình/giây (đổi nhịp lúc dựng)', 'keys': [p['anh']] + ([p['video']] if p.get('video') else []),
               **({'video': p['video']} if p.get('video') else {}), 'model': 'Kling 4.5 · nháp 480p · chỉ ảnh đầu', 'usd': 0.49,
               'cau': vi, 'cau_en': en, 'tt': p['tt'], 'ghi': p['ghi']})
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-1g_v2.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(kh), 'phần ·', sum(len(k['cau_en']) for k in kh) // len(kh), 'ký tự / câu lệnh Anh (TB)')
