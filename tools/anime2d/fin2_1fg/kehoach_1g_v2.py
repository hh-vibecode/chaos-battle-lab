# Kế hoạch cảnh 1G theo khuôn 4 KHỐI (anh 18/12 tối): Kling 4.5 CHỈ ẢNH ĐẦU, tối đa 2 nhân vật / lần, ảnh đầu thể hiện rõ style + nhân vật.
# Bản 2 (anh: "promt cứ hơi sơ sài", gộp C2 + C3 thành 1 phần biến thân): fal nhận tối đa ~5000 ký tự → NÉN phần chung, DỒN chữ cho từng nhịp
# (bố cục tiền / trung / hậu cảnh, động tác lấy đà → ra đòn → kết, hiệu ứng, máy). Ra out/fin2-1fg/c1g/v2/C*.vi.txt + .en.txt + kh_f2-1g_v2.json (đưa Lab).
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', 'c1g', 'v2'); os.makedirs(D, exist_ok=True)
for f in os.listdir(D): os.remove(os.path.join(D, f))
MAX = 4950  # fal / kling.js chặn 5000

def glob_en(n, mood, accent, light, mp):
    return ("[GLOBAL VISUAL DIRECTION]\n"
        f"@image_1 is the first frame: follow its exact art style and characters. {n}-second 2D hand-drawn Japanese TV action anime, hard cuts, {mood}, 16:9. "
        "Bold black ink outlines, flat two-tone cel shading, big solid black masses, few lines on bodies, flat inked effects, smear frames and speed lines, sakuga timing. "
        f"Palette: blood-red sky, black clouds, dark purple ruins, black and white; {accent}.\n"
        f"LIGHT: {light}\n"
        "MOTION & CAMERA: weighty, anticipation before every hit, follow-through after, hit-stop and handheld shake on contact, debris falls with gravity, dust bursts on impact; "
        "real-time speed. The camera is always moving. No morphing, same character design in every shot.\n"
        f"MAP: {mp}\n")
def glob_vi(n, mood, accent, light, mp):
    return ("[ĐỊNH HƯỚNG HÌNH ẢNH]\n"
        f"@image_1 là khung đầu: theo đúng nét vẽ và nhân vật trong ảnh. Anime hành động 2D vẽ tay kiểu TV Nhật {n} giây, có cắt cảnh, {mood}, 16:9. "
        "Viền mực đen đậm, tô phẳng bóng 2 tông, mảng đen lớn, ít nét trên thân, hiệu ứng mảng phẳng có viền mực, khung nhoè + vạch tốc độ, nhịp sakuga. "
        f"Bảng màu: trời đỏ máu, mây đen, phế tích tím sẫm, đen và trắng; {accent}.\n"
        f"ÁNH SÁNG: {light}\n"
        "CHUYỂN ĐỘNG & MÁY: có sức nặng, lấy đà trước mỗi cú, có đà theo sau, khựng + rung tay lúc chạm, mảnh vỡ rơi theo trọng lực, bụi bung khi va chạm; "
        "tốc độ thật. Máy luôn chuyển động. Không biến dạng, nhân vật giữ nguyên tạo hình mọi cảnh.\n"
        f"BẢN ĐỒ: {mp}\n")

BEAM_EN = "THE BEAM: blinding white core, pale lavender inside, black ink streaks, blood-red glowing edge, as wide as a city block. Never pink, never blue."
BEAM_VI = "TIA: lõi trắng chói, trong tím oải hương nhạt, vệt mực đen, viền đỏ máu phát sáng, rộng cả dãy phố. Không hồng, không xanh."
SET_EN = "SETTING: one long straight ruined avenue with white centre dashes, broken purple buildings on both sides, cracked asphalt, rubble."
SET_VI = "BỐI CẢNH: đại lộ dài thẳng đổ nát, vạch giữa trắng, nhà tím vỡ hai bên, mặt đường nứt, gạch đá."
EXC_EN = "EXCLUDE: no 3D, no photoreal texture, no text, no subtitles, no extra characters, no face change."
EXC_VI = "LOẠI TRỪ: không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt."
C_EN = {
 'dog': "- THE CHAINED DOG: orange-tan head, long blunt snout, big black nose tip, two tall upright ears, angry frown, light grey knit sweater, pale blue rolled-up jeans, red and white sneakers, tall slim body; iron chains wrap him and pull both arms out to the sides. Chained in place the whole time.",
 'man': "- THE MUSCULAR MAN: bare muscular chest, short dark swept-back hair, short dark beard, square jaw, calm cold eyes, dark grey jeans, black boots; only black, white and grey; always calm.",
 'bien': "- THE GIANT (one man transforming, in this order): 0) THE MAN at human size: bare muscular chest, short dark swept-back hair, short dark beard, dark grey jeans, black boots. 1) THE SKELETON: white bones taller than the buildings, hugely wide shoulders, small skull that keeps short dark swept-back hair and a short dark beard. "
         "2) THE MUSCLE GIANT: red skinless muscle bundles with pale cream tendon bands, swollen shoulders, chest and arms, same small head. "
         "3) THE COLOSSUS: grey skin in black-and-white ink, taller than the clouds, hugely swollen back, shoulders, chest and arms, small head with the man's calm face, short dark hair and beard, dark grey jeans, black boots. White steam pours off him in every stage.",
 'to': "- THE COLOSSUS: taller than the clouds, hugely swollen back, shoulders, chest and arms, small head with short dark swept-back hair and short dark beard, grey skin in black-and-white ink, dark grey jeans, black boots, white steam pouring off his shoulders. Never red, never skinless.",
}
C_VI = {
 'dog': "- CHÚ CHÓ BỊ XÍCH: đầu cam vàng, mõm dài tù, chóp mũi đen to, hai tai dựng cao, mặt cau có, áo len xám nhạt, jean xanh nhạt xắn gấu, giày đỏ trắng, dáng cao gầy; xích sắt quấn người kéo dang hai tay. Bị xích đứng yên suốt cảnh.",
 'man': "- NGƯỜI CƠ BẮP: cởi trần cơ bắp, tóc đen ngắn vuốt ngược, râu đen ngắn, hàm vuông, mắt bình thản lạnh, jean xám đậm, bốt đen; chỉ đen, trắng, xám; luôn bình thản.",
 'bien': "- NGƯỜI KHỔNG LỒ (một người đang biến thân, theo đúng thứ tự): 0) NGƯỜI CƠ BẮP cỡ người thật: cởi trần, tóc đen ngắn vuốt ngược, râu ngắn, jean xám đậm, bốt đen. 1) BỘ XƯƠNG: xương trắng cao hơn nhà, vai cực rộng, sọ nhỏ vẫn còn tóc đen vuốt ngược + râu ngắn. "
         "2) NGƯỜI CƠ: bó cơ đỏ không da, dải gân kem, vai / ngực / tay phình, cùng cái đầu nhỏ. "
         "3) NGƯỜI KHỔNG LỒ: da xám vẽ mực đen trắng, cao hơn mây, lưng / vai / ngực / tay phình cực to, đầu nhỏ đúng mặt bình thản của người cơ bắp, tóc + râu đen ngắn, jean xám đậm, bốt đen. Khói trắng phụt ra ở cả 3 dạng.",
 'to': "- NGƯỜI KHỔNG LỒ: cao hơn mây, lưng / vai / ngực / tay phình cực to, đầu nhỏ tóc đen vuốt ngược + râu ngắn, da xám vẽ mực đen trắng, jean xám đậm, bốt đen, khói trắng bốc từ vai. Không bao giờ đỏ, không mất da.",
}
def lock(lang, keys, only, extra='', nobeam=False):
    C, S, B = (C_EN, SET_EN, BEAM_EN) if lang == 'en' else (C_VI, SET_VI, BEAM_VI)
    head = "[CHARACTER LOCK] (copy exactly from @image_1, never redesign, same face and outfit in every shot)" if lang == 'en' else "[KHOÁ NHÂN VẬT] (chép đúng @image_1, không vẽ lại, cùng mặt cùng đồ mọi cảnh)"
    return head + "\n" + "\n".join(C[k] for k in keys) + f"\n{only}\n{S}" + ('' if nobeam else f"\n{B}") + (f"\n{extra}" if extra else '') + "\n"

MAP_FULL_EN = "the black monster is a tiny silhouette far NORTH at the end of the avenue and its beam travels SOUTH; the man stands mid-avenue; the chained dog is SOUTH behind him. Side views: north = screen-left."
MAP_FULL_VI = "con quái đen chỉ là bóng bé xíu xa phía BẮC cuối đại lộ, tia đi về NAM; người đứng giữa đại lộ; chú chó bị xích ở phía NAM sau lưng anh. Cảnh ngang: bắc = bên trái."
MAP_SOLO_EN = "the beam comes from far NORTH down the avenue; the giant stands mid-avenue; no monster visible, only its light. Side views: north = screen-left."
MAP_SOLO_VI = "tia đến từ xa phía BẮC dọc đại lộ; người khổng lồ đứng giữa đại lộ; không thấy con quái, chỉ thấy ánh tia. Cảnh ngang: bắc = bên trái."
LIGHT_EN = "the white-lavender glare of the beam from the north end of the avenue in every shot."
LIGHT_VI = "mọi cảnh sáng bằng ánh trắng tím nhạt của tia từ đầu bắc đại lộ."

P = []
# ---------------- C1 ----------------
P.append(dict(so='C1', ten='Chắn đường + cắn tay + sét', giay=10, anh='mg-10', video='clip-c1', tt='xong', nv=['man', 'dog'],
 ghi="Clip cũ anh đã OK (câu lệnh kiểu cũ). Câu lệnh này chỉ dùng nếu làm lại để sửa mặt trôi giây 5–7 → khi đó vẽ ảnh đầu mới thấy rõ mặt (n10 Gigachad quay lưng).",
 mood=('tense and powerful', 'căng và mạnh'), acc=('golden yellow only for the lightning', 'vàng kim CHỈ cho sét'),
 light=(LIGHT_EN, LIGHT_VI), mp=(MAP_FULL_EN, MAP_FULL_VI),
 only=("Only these two characters.", "Chỉ 2 nhân vật này."),
 fx=("THE LIGHTNING: golden-yellow branching bolts, the only yellow in the film.", "SÉT: vàng kim phân nhánh, màu vàng duy nhất trong phim."),
 en=[
  "0.0–2.0s: exactly the camera of @image_1, low behind the chained dog, chains stretching across the foreground. ACTION: the muscular man slides in from the right on his boots, a long dust trail behind, and stops on the centre line a few metres ahead of the dog; his right boot SLAMS down and the asphalt cracks. He stands with his back to the dog, facing the beam. CAMERA: slight push in, shake on the stomp.",
  "2.0–3.5s: hard cut, camera lying on the asphalt. ACTION: extreme close-up of his black boot on the cracked road, spider-web cracks racing outward, small stones jumping. CAMERA: slow push toward the boot. FX: the far beam glare throws long shadows toward the lens.",
  "3.5–5.0s: hard cut, extreme close-up of ONE eye of the muscular man (short dark swept-back hair, short beard). ACTION: calm, cold, he never blinks; the beam's reflection in his iris grows bigger and brighter. CAMERA: slow push into the iris. FX: hair whipping in the pressure wind.",
  "5.0–7.0s: hard cut, medium close-up, front three-quarter of the same face (short dark swept-back hair, short dark beard, square jaw, calm eyes). ACTION: he calmly raises his clenched fist and sets his teeth against its side, a transformation ritual, no blood. CAMERA: slow orbit around his face. FX: white beam light on his face from behind the camera.",
  "7.0–8.5s: hard cut, extreme high angle straight down over the avenue (north at top). ACTION: his tiny figure mid-road; a gigantic column of golden-yellow lightning strikes exactly on him. CAMERA: still, then hard shake on the strike.",
  "8.5–10.0s: ACTION: one blinding golden-white flash frame, branching golden bolts, rings of dust blasting across the rooftops, the spot swallowed by golden light and white steam. CAMERA: shake, slow rise.",
 ],
 vi=[
  "0.0–2.0s: đúng góc máy @image_1, thấp sau lưng chú chó, xích căng ngang tiền cảnh. HÀNH ĐỘNG: người cơ bắp trượt vào từ bên phải trên đôi bốt, kéo vệt bụi dài, dừng trên vạch giữa cách chú chó vài mét phía trước; bốt phải ĐẠP ẦM, mặt đường nứt. Anh quay lưng về chú chó, mặt hướng về tia. MÁY: đẩy nhẹ vào, rung lúc đạp.",
  "2.0–3.5s: cắt, máy nằm sát mặt đường. HÀNH ĐỘNG: cực cận chiếc bốt đen trên mặt đường nứt, vết nứt mạng nhện chạy ra, sỏi nảy lên. MÁY: đẩy chậm về phía bốt. HIỆU ỨNG: ánh tia xa hắt bóng dài về phía ống kính.",
  "3.5–5.0s: cắt, cực cận MỘT mắt người cơ bắp (tóc đen vuốt ngược, râu ngắn). HÀNH ĐỘNG: bình thản, lạnh, không chớp; ánh tia phản chiếu trong tròng mắt to và sáng dần. MÁY: đẩy chậm vào tròng mắt. HIỆU ỨNG: tóc bay trong gió áp suất.",
  "5.0–7.0s: cắt, cận trung, chéo 3/4 trước cùng khuôn mặt đó (tóc đen vuốt ngược, râu ngắn, hàm vuông, mắt bình thản). HÀNH ĐỘNG: thong thả đưa nắm tay lên, răng cắn vào cạnh nắm tay, nghi thức biến thân, không máu. MÁY: xoay chậm quanh mặt. HIỆU ỨNG: ánh tia trắng hắt lên mặt từ sau máy.",
  "7.0–8.5s: cắt, trên cao nhìn thẳng xuống đại lộ (bắc ở mép trên). HÀNH ĐỘNG: anh bé xíu giữa đường; cột sét vàng kim khổng lồ giáng đúng chỗ anh. MÁY: đứng yên, rung mạnh lúc sét đánh.",
  "8.5–10.0s: HÀNH ĐỘNG: 1 khung loé trắng vàng chói, sét vàng phân nhánh, vòng bụi toả qua mái nhà, chỗ đó chìm trong ánh vàng + khói trắng. MÁY: rung, nâng chậm lên.",
 ],
 snd=("SOUND: boot skid on gravel, then a heavy stomp and asphalt crack at 1.8s; low rumble of the approaching beam throughout; howling pressure wind on the eye; electric crackle at 7s; deafening thunder crack with heavy bass at 8.5s.",
      "TIẾNG: bốt trượt trên sỏi, rồi đạp ầm + nứt đường ở 1.8s; tiếng tia ầm ì đang tới suốt clip; gió áp suất rít ở cận mắt; lách tách điện ở 7s; sét nổ đinh tai, trầm nặng ở 8.5s."),
))
# ---------------- C2: biến thân (gộp C2 + C3 cũ; anh 18/12 tối: tả chuẩn biến thân kiểu "titan" — từ người nhỏ, xương bung ra cùng hơi nước; mẫu GIF Ymir tách 16 khung ở out/review/f2-1g-4khoi/aot/) ----------------
P.append(dict(so='C2', ten='Biến thân kiểu titan: người nhỏ → xương bung ra → cơ → da → người khổng lồ', giay=15, anh='mg-20', tt='cho', nv=['bien'],
 ghi="GỘP C2 + C3 cũ, tả theo GIF mẫu anh gửi (Ymir): loé trắng → trong ánh vàng sợi xương + gân bắn ra như cáp xoắn từ người nhỏ → bộ xương phình to lao về phía máy → cơ đan theo xương → mặt → cận mắt. 15s ($0.73) — anh chốt độ dài. ẢNH ĐẦU PHẢI VẼ MỚI (Lab đang tạm gắn n20): người cơ bắp cỡ người thật, rõ mặt, đứng giữa đại lộ trong cột sét vàng (n20 bộ xương to không còn đúng vì phải bắt đầu từ người nhỏ).",
 mood=('explosive, monstrous, awe-inspiring', 'bùng nổ, quái dị, choáng ngợp'),
 acc=('during the transformation everything is bathed in blinding golden-orange light with embers', 'lúc biến thân mọi thứ chìm trong ánh vàng cam chói có tàn lửa'),
 light=("blinding golden-white light from the transformation itself, then the white-lavender glare of the beam from the north once the steam clears.",
        "ánh vàng trắng chói từ chính cú biến thân, khi hơi nước tan thì là ánh trắng tím nhạt của tia từ phía bắc."),
 mp=(MAP_SOLO_EN, MAP_SOLO_VI),
 only=("Only this one character, always the same man. The dog and the monster are not in this sequence.", "Chỉ 1 nhân vật này, luôn là cùng một người. Chú chó và con quái không có trong lần này."),
 en=[
  "0.0–1.0s: exactly @image_1, the muscular man at human size mid-avenue inside the golden lightning, teeth against his fist. ACTION: a blinding white-gold flash swallows him, only his small dark silhouette visible in the light. CAMERA: hard shake, slight push in.",
  "1.0–3.0s: hard cut, inside the golden light, embers and red flesh shards flying past the lens. ACTION: thin white bone strands and red sinew cords shoot out of his small body in every direction like twisting cables; a skull and spine many times his size assemble around him and he vanishes inside its neck; lightning crackles along the strands. CAMERA: fast push in.",
  "3.0–5.0s: hard cut, same golden light. ACTION: the skeleton swells toward the camera at terrifying speed, glowing eye sockets, giant bony hands reaching past the lens; red muscle strands knit along the bones from the core outward; short dark hair and beard sprout on the skull. CAMERA: pulls back fast to keep it in frame.",
  "5.0–7.0s: hard cut, outside, street level far away. ACTION: a gigantic dome of white steam and golden light erupts mid-avenue, a shockwave ring flattening the rubble and shaking every building; inside it a silhouette rises taller than the rooftops. CAMERA: low, hard shake, a wall of steam rushing at the lens.",
  "7.0–9.0s: hard cut, rooftop level. ACTION: a half-muscled bony hand bursts out of the steam, rises, then SLAMS down and crushes the top floor of a building, slabs bursting, rebar bending. CAMERA: low at the roof edge, hit-stop and shake.",
  "9.0–11.0s: hard cut, worm's-eye through thinning steam. ACTION: red muscle bundles and pale cream tendon bands snap tight over the whole body, then grey skin floods up from the feet like spilled ink, dark grey jeans and black boots forming. CAMERA: continuous tilt up.",
  "11.0–13.0s: hard cut, push in on the face. ACTION: skin seals the last red on the face: the calm face of the same man (short dark swept-back hair, short dark beard, square jaw), steam pouring from his mouth. CAMERA: push in to an extreme close-up of his eyes opening, cold.",
  "13.0–15.0s: hard cut, extreme worm's-eye from the street. ACTION: THE COLOSSUS stands upright as the steam clears, buildings only to his ankles, black cloud crossing his chest. CAMERA: slow tilt up, hold.",
 ],
 vi=[
  "0.0–1.0s: đúng @image_1, người cơ bắp cỡ người thật đứng giữa đại lộ trong cột sét vàng, răng cắn vào nắm tay. HÀNH ĐỘNG: một khung loé trắng vàng chói nuốt lấy anh, chỉ còn bóng đen nhỏ của anh trong ánh sáng. MÁY: rung mạnh, đẩy nhẹ vào.",
  "1.0–3.0s: cắt, bên trong ánh vàng, tàn lửa và mảnh thịt đỏ bay qua ống kính. HÀNH ĐỘNG: sợi xương trắng mảnh và dây gân đỏ bắn ra từ người nhỏ của anh về mọi hướng như dây cáp xoắn; hộp sọ + cột sống to gấp nhiều lần anh ráp lại quanh anh, anh biến vào trong gáy nó; sét lách tách chạy dọc các sợi. MÁY: đẩy nhanh vào.",
  "3.0–5.0s: cắt, vẫn trong ánh vàng. HÀNH ĐỘNG: bộ xương phình to lao về phía máy với tốc độ đáng sợ, hốc mắt phát sáng, bàn tay xương khổng lồ vươn qua ống kính; sợi cơ đỏ đan dọc xương từ lõi ra ngoài; tóc đen ngắn + râu mọc trên sọ. MÁY: lùi nhanh để giữ trong khung.",
  "5.0–7.0s: cắt, bên ngoài, ngang mặt đường từ xa. HÀNH ĐỘNG: một vòm hơi nước trắng + ánh vàng khổng lồ bùng lên giữa đại lộ, vòng xung kích quét phẳng gạch đá, mọi toà nhà rung; bên trong một bóng người dâng lên cao hơn mái nhà. MÁY: thấp, rung mạnh, bức tường hơi nước lao vào ống kính.",
  "7.0–9.0s: cắt, ngang mái nhà. HÀNH ĐỘNG: bàn tay xương đã phủ nửa cơ phá khỏi hơi nước, nhấc lên rồi ĐẬP xuống bóp nát tầng trên cùng một toà nhà, tấm bê tông bung, thép uốn cong. MÁY: thấp ở mép mái, khựng + rung.",
  "9.0–11.0s: cắt, góc ngước xuyên qua hơi nước đang tan. HÀNH ĐỘNG: bó cơ đỏ + dải gân kem bật căng phủ kín người, rồi da xám tràn từ chân lên như mực loang, jean xám đậm + bốt đen hiện ra. MÁY: lia liền lên.",
  "11.0–13.0s: cắt, đẩy vào mặt. HÀNH ĐỘNG: da phủ nốt chỗ đỏ cuối trên mặt: đúng khuôn mặt bình thản của người đó (tóc đen vuốt ngược, râu ngắn, hàm vuông), hơi nước phụt từ miệng. MÁY: đẩy vào cực cận đôi mắt mở ra, lạnh.",
  "13.0–15.0s: cắt, góc ngước cực thấp từ mặt đường. HÀNH ĐỘNG: NGƯỜI KHỔNG LỒ đứng thẳng khi hơi nước tan, nhà chỉ tới mắt cá, mây đen cắt ngang ngực. MÁY: lia chậm lên, giữ.",
 ],
 snd=("SOUND: a deafening thunder crack at 0s; crackling electricity and whipping cables 1–3s; bones cracking and growing; a huge deep steam explosion with bass shockwave at 5s; concrete crushing at 8s; wet muscle snapping; a long steam exhale at 12s; wind at 14s.",
      "TIẾNG: sét nổ đinh tai ở 0s; điện lách tách + tiếng cáp quất 1–3s; xương nứt rắc và lớn lên; hơi nước nổ trầm cực lớn + sóng xung kích ở 5s; bê tông vỡ ở 8s; cơ bật ướt; hơi nước thở ra dài ở 12s; gió ở 14s."),
 nobeam=True,
))
# ---------------- C3: tầm vóc ----------------
P.append(dict(so='C3', ten='Tầm vóc: chú chó giữa hai chân, đưa tay chắn', giay=10, anh='mg-23', tt='cho', nv=['to', 'dog'],
 ghi="Ảnh đầu n23 CHƯA ĐẠT luật 2 nhân vật: còn con quái Friend to ở cuối đường → GPT sửa đúng 1 chỗ (bỏ Friend, chỉ còn ánh tia) trước khi chạy. Chú chó + người khổng lồ rõ dáng, màu.",
 mood=('epic and tense', 'hoành tráng, căng'), acc=('no other accent colour', 'không màu nhấn khác'),
 light=(LIGHT_EN, LIGHT_VI), mp=(MAP_SOLO_EN.replace('the giant stands mid-avenue', 'the giant stands mid-avenue with the chained dog between his boots'),
                                 MAP_SOLO_VI.replace('người khổng lồ đứng giữa đại lộ', 'người khổng lồ đứng giữa đại lộ, chú chó bị xích giữa hai bốt')),
 only=("Only these two characters.", "Chỉ 2 nhân vật này."),
 en=[
  "0.0–2.5s: exactly @image_1, low behind the small chained dog standing between the colossal black boots, the cracked purple road leading north to the beam's blinding point. ACTION: the point swells into a wall of light rushing closer; the chains across the boots rattle and lift in the pressure wind; the dog's ears flatten and he looks up. CAMERA: slow push in over the dog's head toward the light.",
  "2.5–5.0s: hard cut, behind the colossus at boot height. ACTION: he shifts his weight and plants his boots wider, the asphalt splitting under each heel, chunks jumping. Then one continuous rise: dark jeans, the huge grey back, the swollen shoulders, the small head (short dark hair, short beard), a band of black cloud crossing at chest height. CAMERA: one continuous tilt from boots to head.",
  "5.0–7.0s: hard cut, extreme wide side view, north on screen-left. ACTION: the colossus stands across the avenue like a tower, the tiny chained dog between his heels; the beam's light floods in from the left and every ruined building throws long shadows to the right. CAMERA: slow dolly to the right, shake from the pressure wind.",
  "7.0–10.0s: hard cut, high angle over the colossus's right shoulder looking north up the avenue. ACTION: he draws both arms back (anticipation), then thrusts both open palms forward toward the beam, steam blasting back off his arms in two long streams; the head of the beam races in until it is a few metres from his palms. CAMERA: fast push in over his shoulder, shake growing.",
 ],
 vi=[
  "0.0–2.5s: đúng @image_1, thấp sau lưng chú chó bị xích bé nhỏ đứng giữa hai chiếc bốt đen khổng lồ, mặt đường tím nứt dẫn về phía bắc tới điểm sáng chói của tia. HÀNH ĐỘNG: điểm sáng phình thành bức tường ánh sáng lao tới; xích vắt ngang hai bốt rung lách cách, bị gió áp suất nhấc lên; tai chú chó cụp lại, nó ngước lên. MÁY: đẩy chậm qua đầu chú chó về phía ánh sáng.",
  "2.5–5.0s: cắt, sau lưng người khổng lồ ngang tầm bốt. HÀNH ĐỘNG: anh dồn trọng tâm, đặt hai bốt rộng ra, mặt đường toác dưới mỗi gót, mảng nhựa nảy lên. Rồi máy đi liền lên: jean đậm, tấm lưng xám khổng lồ, đôi vai phình, cái đầu nhỏ (tóc đen ngắn, râu ngắn), dải mây đen cắt ngang ngực. MÁY: một đường lia liền từ bốt lên đầu.",
  "5.0–7.0s: cắt, toàn cảnh cực rộng nhìn ngang, bắc bên trái. HÀNH ĐỘNG: người khổng lồ đứng chắn ngang đại lộ như một toà tháp, chú chó bé xíu giữa hai gót; ánh tia tràn vào từ bên trái, mọi toà nhà đổ bóng dài sang phải. MÁY: trượt chậm sang phải, rung vì gió áp suất.",
  "7.0–10.0s: cắt, trên cao qua vai phải người khổng lồ nhìn dọc đại lộ về bắc. HÀNH ĐỘNG: anh kéo hai tay ra sau (lấy đà), rồi đẩy thẳng hai lòng bàn tay về phía tia, khói phụt ngược khỏi hai cánh tay thành hai luồng dài; đầu tia lao tới chỉ còn cách lòng bàn tay vài mét. MÁY: đẩy nhanh qua vai, rung tăng dần.",
 ],
 snd=("SOUND: the beam's roar growing louder all the time; chains rattling at 1s; asphalt splitting under his heels at 3s; howling pressure wind from 5s; a steam blast off his arms at 8s.",
      "TIẾNG: tiếng tia gầm to dần suốt clip; xích lách cách ở 1s; mặt đường toác dưới gót ở 3s; gió áp suất rít từ 5s; khói phụt từ hai tay ở 8s."),
))
# ---------------- C4: đỡ tia ----------------
P.append(dict(so='C4', ten='Đỡ tia: xẻ đôi, dang tay, ánh sáng nuốt trọn', giay=10, anh='mg-34', tt='cho', nv=['to'],
 ghi="Ảnh đầu n34 (sửa từ khung Titan anh duyệt 17/12): người khổng lồ quay lưng về máy, tia chưa chạm, rõ nét → đạt. 1 nhân vật + tia. Dựa clip thử 8s trên Lab (mục 'Clip thử đỡ tia 8s', đã sống động) + luật màu tia + luôn quay lưng + ánh sáng nuốt trọn người rồi mới hết.",
 mood=('fast, overwhelming, powerful', 'nhanh, áp đảo, mạnh'), acc=('no other accent colour', 'không màu nhấn khác'),
 light=(LIGHT_EN, LIGHT_VI), mp=(MAP_SOLO_EN, MAP_SOLO_VI),
 only=("Only this one character, always with his BACK to the camera.", "Chỉ 1 nhân vật này, luôn QUAY LƯNG về máy."),
 en=[
  "0.0–1.5s: exactly @image_1, high behind the colossus, the ruined city spread below. ACTION: the beam rushes in from the far upper right and swells enormously; he braces, knees bending, both open palms raised toward it, steam blasting off his shoulders. CAMERA: fast push in over his shoulder.",
  "1.5–3.0s: hard cut, extreme close-up of his two huge open palms from behind, fingers spread. ACTION: the blinding beam SLAMS into them: one inverted black-and-white impact frame, a shockwave ring bursts outward through the clouds, his fingers strain and bend back. CAMERA: hit-stop, then hard shake.",
  "3.0–5.0s: hard cut, back to the high angle behind him. ACTION: the beam RIPS IN TWO at his palms; the two halves tear past his left and right sides and carve two burning trenches through the city, the ground boiling, buildings peeling away, rocks flying up. CAMERA: strong shake, slow push.",
  "5.0–7.0s: hard cut, low worm's-eye from the street behind his heels. ACTION: he stands between the two roaring rivers of light, a band of cloud at his chest; he plants his boots and pushes forward step by step, the street cracking under each heel. CAMERA: slow tilt up his back.",
  "7.0–10.0s: hard cut, wide from behind him. ACTION: he spreads both arms wide and takes the full force; the light swells until it completely SWALLOWS his whole body, then the screen becomes a total white-out with only black debris silhouettes drifting. CAMERA: slow pull back, then hold on the white.",
 ],
 vi=[
  "0.0–1.5s: đúng @image_1, trên cao sau lưng người khổng lồ, thành phố đổ nát trải bên dưới. HÀNH ĐỘNG: tia lao tới từ xa góc trên phải, phình cực to; anh gồng người, khuỵu gối, hai lòng bàn tay giơ về phía tia, khói phụt từ vai. MÁY: đẩy nhanh qua vai.",
  "1.5–3.0s: cắt, cực cận hai lòng bàn tay khổng lồ nhìn từ sau, ngón xoè. HÀNH ĐỘNG: tia chói ĐẬP vào: 1 khung âm bản đen trắng, vòng xung kích nổ xuyên qua mây, ngón tay gồng căng bị đẩy ngửa ra. MÁY: khựng, rồi rung mạnh.",
  "3.0–5.0s: cắt, về góc cao sau lưng. HÀNH ĐỘNG: tia RÁCH ĐÔI tại lòng bàn tay; hai nửa sượt qua hai bên trái phải, cày hai rãnh cháy xuyên thành phố, đất sôi, nhà bong ra, đá bay lên. MÁY: rung mạnh, đẩy chậm.",
  "5.0–7.0s: cắt, góc ngước thấp từ mặt đường sau gót chân. HÀNH ĐỘNG: anh đứng giữa hai dòng sáng gầm rú, dải mây ngang ngực; ghìm bốt đẩy tới từng bước, mặt đường nứt dưới mỗi gót. MÁY: lia chậm dọc lưng lên.",
  "7.0–10.0s: cắt, toàn cảnh sau lưng. HÀNH ĐỘNG: anh dang rộng hai tay đỡ trọn; ánh sáng phình lên NUỐT TRỌN cả người anh, rồi cả màn trắng xoá chỉ còn bóng đen mảnh vụn trôi. MÁY: lùi chậm ra, giữ trên màn trắng.",
 ],
 snd=("SOUND: the beam's deafening roar; a massive bass impact with a sharp crack at 1.5s; tearing hiss of the split beam from 3s; ground rumbling, rocks clattering; everything rising into one roaring rush, then sudden silence on the white-out at 9.5s.",
      "TIẾNG: tia gầm đinh tai; cú trầm cực nặng + tiếng nứt chát ở 1.5s; tiếng rít xé của tia bị chẻ từ 3s; đất rền, đá lách cách; tất cả dâng thành một luồng gầm, rồi lặng phắt khi trắng xoá ở 9.5s."),
))

kh = []
for p in P:
    en = (glob_en(p['giay'], p['mood'][0], p['acc'][0], p['light'][0], p['mp'][0]) + "\n" + lock('en', p['nv'], p['only'][0], p.get('fx', ('', ''))[0], p.get('nobeam', False))
          + "\n[TIMESTAMPED CHOREOGRAPHY]\n" + "\n".join(p['en']) + "\n\n[SOUND & EXCLUSION]\n" + p['snd'][0] + " Sound effects only. No music, no voice, no dialogue.\n" + EXC_EN + "\n")
    vi = (glob_vi(p['giay'], p['mood'][1], p['acc'][1], p['light'][1], p['mp'][1]) + "\n" + lock('vi', p['nv'], p['only'][1], p.get('fx', ('', ''))[1], p.get('nobeam', False))
          + "\n[KỊCH BẢN THEO GIÂY]\n" + "\n".join(p['vi']) + "\n\n[TIẾNG & LOẠI TRỪ]\n" + p['snd'][1] + " Chỉ tiếng hiệu ứng. Không nhạc, không giọng, không thoại.\n" + EXC_VI + "\n")
    tl = sum(len(x) for x in p['en'])
    print(f"{p['so']}: EN {len(en)} ký tự (kịch bản {tl} = {tl * 100 // len(en)}%) · {p['giay']}s")
    assert len(en) <= MAX, f"{p['so']} quá dài {len(en)} > {MAX}"
    assert len(p['en']) == len(p['vi'])
    open(f"{D}/{p['so']}.en.txt", 'w', encoding='utf-8').write(en)
    open(f"{D}/{p['so']}.vi.txt", 'w', encoding='utf-8').write(vi)
    kh.append({'so': p['so'], 'ten': p['ten'], 'giay': p['giay'], 'nhip': 'nhịp 24 hình/giây (đổi nhịp lúc dựng)', 'keys': [p['anh']] + ([p['video']] if p.get('video') else []),
               **({'video': p['video']} if p.get('video') else {}), 'model': 'Kling 4.5 · nháp 480p · chỉ ảnh đầu', 'usd': round(p['giay'] * 0.049, 2),
               'cau': vi, 'cau_en': en, 'tt': p['tt'], 'ghi': p['ghi']})
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-1g_v2.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(kh), 'phần · mới (trừ C1):', round(sum(k['usd'] for k in kh if k['tt'] != 'xong'), 2), 'USD')
