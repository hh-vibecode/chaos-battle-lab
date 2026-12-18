# Cảnh 1G bản 3 (anh 18/12 tối: "xử lý mấy cái sau theo cái t vừa khen") — làm Y NHƯ 1F-2 bản 2 (note cach-lam-phim mục 3c, thẻ ban-3):
# mỗi phần 10s, 8 nhịp ~1–1.5s, hard cut, xen TO / CẬN, tốc độ ghi bằng thời gian, tỉ lệ ghi bằng thước đo, ≤2 nhân vật,
# ảnh đầu = khung cuối phần trước (C2: khung cuối clip C1 qua --noi-tu; C3 / C4: ảnh cuối GPT của phần trước, vì clip kết ĐÚNG ảnh đó),
# ảnh cuối = khung CINEMATIC GPT (out/fin2-1fg/1g-moi/c*-cuoi-*.png). Ra out/fin2-1fg/c1g/v3/C*.en.txt / .vi.txt + kh_f2-1g_v3.json (Lab).
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', 'c1g', 'v3'); os.makedirs(D, exist_ok=True)
GIAY, MAX = 10, 4700   # --noi-tu tự thêm câu nối → chừa chỗ dưới 5000

def glob(lang, mood, light, mp):
    if lang == 'en':
        return ("[GLOBAL VISUAL DIRECTION]\n"
            f"@image_1 is the first frame and @image_2 is the last frame: follow their exact art style and characters. {GIAY}-second 2D hand-drawn Japanese TV action anime, hard cuts, {mood}, everything at high speed, 16:9. "
            "Bold black ink outlines, flat two-tone cel shading, big solid black masses, few lines on bodies, flat inked effects, smear frames and speed lines, sakuga timing. "
            "Palette: blood-red sky, black clouds, dark purple ruins, black, white and grey.\n"
            f"LIGHT: {light}\n"
            "MOTION & CAMERA: weighty, recoil and follow-through, hit-stop and handheld shake on impact, debris falls with gravity, dust bursts everywhere; real-time speed. The camera is always moving. No morphing, same character design in every shot.\n"
            f"MAP: {mp}\n")
    return ("[ĐỊNH HƯỚNG HÌNH ẢNH]\n"
        f"@image_1 là khung đầu, @image_2 là khung cuối: theo đúng nét vẽ và nhân vật trong 2 ảnh. Anime hành động 2D vẽ tay kiểu TV Nhật {GIAY} giây, có cắt cảnh, {mood}, mọi thứ tốc độ cao, 16:9. "
        "Viền mực đen đậm, tô phẳng bóng 2 tông, mảng đen lớn, ít nét trên thân, hiệu ứng mảng phẳng có viền mực, khung nhoè + vạch tốc độ, nhịp sakuga. "
        "Bảng màu: trời đỏ máu, mây đen, phế tích tím sẫm, đen, trắng, xám.\n"
        f"ÁNH SÁNG: {light}\n"
        "CHUYỂN ĐỘNG & MÁY: có sức nặng, giật lùi + đà theo sau, khựng + rung tay lúc chạm, mảnh vỡ rơi theo trọng lực, bụi bung khắp nơi; tốc độ thật. Máy luôn chuyển động. Không biến dạng, nhân vật giữ nguyên tạo hình mọi cảnh.\n"
        f"BẢN ĐỒ: {mp}\n")

C = {
 'bien': ("- THE MAN, transforming in this order: 0) human size: bare muscular chest, short dark swept-back hair, short dark beard, square jaw, calm cold eyes, dark grey jeans, black boots. "
          "1) a white SKELETON many times his size, hugely wide shoulders, small skull keeping the short dark hair and beard, glowing eye sockets. 2) red skinless muscle bundles with pale cream tendon bands. "
          "3) THE COLOSSUS exactly as @image_2. White steam pours off him in every stage.",
          "- NGƯỜI ĐÀN ÔNG, biến thân đúng thứ tự: 0) cỡ người thật: cởi trần cơ bắp, tóc đen ngắn vuốt ngược, râu đen ngắn, hàm vuông, mắt bình thản lạnh, jean xám đậm, bốt đen. "
          "1) BỘ XƯƠNG trắng to gấp nhiều lần anh, vai cực rộng, sọ nhỏ vẫn giữ tóc + râu đen ngắn, hốc mắt phát sáng. 2) bó cơ đỏ không da, dải gân kem. "
          "3) NGƯỜI KHỔNG LỒ đúng như @image_2. Khói trắng phụt ra ở mọi dạng."),
 'to': ("- THE COLOSSUS: the same man grown taller than the clouds: hugely swollen back, shoulders, chest and arms, comparatively small head with short dark swept-back hair, short dark beard, square jaw, calm cold eyes, grey skin in black-and-white ink, dark grey jeans, black boots, white steam off his shoulders. Always gigantic: ruined buildings reach only his knees. Never red, never skinless.",
        "- NGƯỜI KHỔNG LỒ: cùng người đó cao hơn mây: lưng / vai / ngực / tay phình cực to, đầu nhỏ hơn hẳn, tóc đen ngắn vuốt ngược, râu đen ngắn, hàm vuông, mắt bình thản lạnh, da xám vẽ mực đen trắng, jean xám đậm, bốt đen, khói trắng bốc từ vai. Luôn khổng lồ: nhà đổ chỉ tới đầu gối. Không bao giờ đỏ, không mất da."),
 'dog': ("- THE CHAINED DOG: orange-tan head, long blunt snout, big black nose tip, two tall upright ears, angry frown, light grey knit sweater, pale blue rolled-up jeans, red and white sneakers, tall slim body; iron chains pull both arms out to the sides. Chained in place, tiny next to the colossus.",
         "- CHÚ CHÓ BỊ XÍCH: đầu cam vàng, mõm dài tù, chóp mũi đen to, hai tai dựng cao, mặt cau có, áo len xám nhạt, jean xanh nhạt xắn gấu, giày đỏ trắng, dáng cao gầy; xích kéo dang hai tay. Bị xích đứng yên, bé xíu cạnh người khổng lồ."),
}
SET = ("SETTING: one long straight ruined avenue with white centre dashes, broken purple buildings on both sides, cracked asphalt, rubble.",
       "BỐI CẢNH: đại lộ dài thẳng đổ nát, vạch giữa trắng, nhà tím vỡ hai bên, mặt đường nứt, gạch đá.")
BEAM = ("THE BEAM: exactly as in the images: pure white core, pale cool lavender inside, black ink streaks, blood-red only as a thin outer edge, as wide as a city block. No pink, no magenta, no blue. Its source is never seen.",
        "TIA: đúng như trong ảnh: lõi trắng tinh, trong tím oải hương lạnh rất nhạt, vệt mực đen, đỏ máu CHỈ là viền mảnh ngoài, rộng cả dãy phố. Không hồng, không hồng sen, không xanh. Không bao giờ thấy nguồn tia.")
EXC = ("EXCLUDE: no 3D, no photoreal texture, no text, no subtitles, no extra characters, no face change.",
       "LOẠI TRỪ: không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt.")
MAP2 = ("the monster is far NORTH at the end of the avenue (never shown); the colossus stands mid-avenue FACING NORTH; the chained dog is just SOUTH of him, between his heels. Side views: north = screen-left.",
        "con quái ở xa phía BẮC cuối đại lộ (không bao giờ thấy); người khổng lồ đứng giữa đại lộ QUAY MẶT VỀ BẮC; chú chó bị xích ngay phía NAM, giữa hai gót anh. Cảnh ngang: bắc = bên trái.")
GLARE = ("the white-lavender glare from the north end of the avenue lights every shot, rim light on his edges.",
         "ánh trắng tím nhạt từ đầu bắc đại lộ rọi mọi cảnh, viền sáng trên mép người anh.")

P = []
P.append(dict(so='C2', ten='Biến thân kiểu titan: hơi nước bùng → xương bắn ra → cơ → da → người khổng lồ trồi lên', dau='dau-c2', cuoi='cuoi-c2', video='clip-c2', nv=['bien'],
 ghi='Anh 18/12: "c2 mô tả chuẩn biến thân là được" → cả 10s chỉ biến thân, đúng thứ tự GIF titan anh gửi. Ảnh đầu = khung cuối clip C1 (cột sét + hơi nước nhìn từ trên cao, máy tự lấy). Ảnh cuối = góc giun, góc nhà đổ tiền cảnh làm thước đo, người khổng lồ trồi lên từ cột hơi nước. 1 nhân vật. Theo GIF titan anh gửi + cách 1F-2.',
 mood=('explosive, monstrous, awe-inspiring', 'bùng nổ, quái dị, choáng ngợp'),
 light=('blinding golden-white light from the transformation, golden lightning, white steam glowing.', 'ánh vàng trắng chói từ cú biến thân, sét vàng kim, hơi nước trắng phát sáng.'),
 mp=('the man stands mid-avenue where the lightning struck, the chained dog a few metres south of him. Side views: north = screen-left.', 'người đứng giữa đại lộ đúng chỗ sét đánh, chú chó bị xích cách vài mét phía nam. Cảnh ngang: bắc = bên trái.'),
 only=('Only this one character; the chained dog appears only as a tiny far figure in the first shot. No monster, no beam in this clip.', 'Chỉ 1 nhân vật này; chú chó bị xích chỉ là bóng bé xíu xa trong cảnh đầu. Không quái, không tia trong clip này.'),
 fx=('THE LIGHTNING: golden-yellow branching bolts, the only yellow in the film.', 'SÉT: vàng kim phân nhánh, màu vàng duy nhất trong phim.'),
 en=[
  "0.0–1.0s: exactly @image_1, high above the avenue where the lightning struck. NO pause: a blinding white-gold flash; the steam ERUPTS upward into a giant column with golden light inside. CAMERA: hit-stop, violent shake.",
  "1.0–2.0s: hard cut, inside the golden light, embers flying past the lens. ACTION: the man's tiny dark silhouette; thin white bone strands and red sinew cords shoot out of his body in every direction like whipping cables, in under half a second. CAMERA: fast push in.",
  "2.0–3.0s: hard cut, same light. ACTION: the strands snap together into a small skull and a spine, then ribs and arm bones, the skeleton growing many times his size in an instant, eye sockets glowing; he vanishes inside its neck. CAMERA: fast pull back.",
  "3.0–4.5s: hard cut, low front. ACTION: the giant skeleton (small skull with short dark hair and beard) lunges toward the camera, huge bony hands reaching past the lens; red muscle strands knit along the bones from the core outward. CAMERA: fast pull back to keep it in frame.",
  "4.5–5.5s: hard cut, street level, far. ACTION: a dome of white steam and golden light explodes mid-avenue, a shockwave ring flattens the rubble; inside it the silhouette rises taller than every rooftop. CAMERA: hard shake, a wall of steam rushes at the lens.",
  "5.5–7.0s: hard cut, close tracking shot along the chest and arm. ACTION: the red muscle swells dense, pale tendon bands snap tight, then grey skin floods over it from the feet up like spilled ink, dark grey jeans and black boots forming, steam bursting from every seam. CAMERA: whip pan along the body.",
  "7.0–8.0s: hard cut, push in on the face. ACTION: skin seals the last red on the face: the calm face of the same man (short dark swept-back hair, short dark beard, square jaw); his eyes snap open, cold, steam pouring from his mouth. CAMERA: fast push into an extreme close-up of the eyes.",
  "8.0–10.0s: hard cut, extreme worm's-eye from the street, a broken building corner huge in the foreground. ACTION: THE COLOSSUS rises out of the steam column, buildings only to his knees, last golden bolts crackling, he looks down calmly. Ends exactly as @image_2. CAMERA: slow tilt up.",
 ],
 vi=[
  "0.0–1.0s: đúng @image_1, trên cao nhìn xuống chỗ sét vừa đánh. KHÔNG dừng: loé trắng vàng chói; hơi nước BÙNG thẳng lên thành cột khổng lồ, ánh vàng bên trong. MÁY: khựng, rung dữ dội.",
  "1.0–2.0s: cắt, bên trong ánh vàng, tàn lửa bay qua ống kính. HÀNH ĐỘNG: bóng đen nhỏ xíu của người đàn ông; sợi xương trắng mảnh + dây gân đỏ bắn ra từ người anh về mọi hướng như dây cáp quất, trong chưa tới nửa giây. MÁY: đẩy nhanh vào.",
  "2.0–3.0s: cắt, vẫn trong ánh vàng. HÀNH ĐỘNG: các sợi ráp phập thành hộp sọ nhỏ + cột sống, rồi xương sườn + xương tay, bộ xương lớn gấp nhiều lần anh trong chớp mắt, hốc mắt phát sáng; anh biến vào trong gáy nó. MÁY: lùi nhanh.",
  "3.0–4.5s: cắt, thấp phía trước. HÀNH ĐỘNG: bộ xương khổng lồ (sọ nhỏ còn tóc + râu đen ngắn) chồm về phía máy, bàn tay xương to vươn qua ống kính; sợi cơ đỏ đan dọc xương từ lõi ra ngoài. MÁY: lùi nhanh để giữ trong khung.",
  "4.5–5.5s: cắt, ngang mặt đường, xa. HÀNH ĐỘNG: vòm hơi nước trắng + ánh vàng nổ bung giữa đại lộ, vòng xung kích quét phẳng gạch đá; bên trong bóng người dâng lên cao hơn mọi mái nhà. MÁY: rung mạnh, bức tường hơi nước lao vào ống kính.",
  "5.5–7.0s: cắt, máy bám sát dọc ngực và cánh tay. HÀNH ĐỘNG: cơ đỏ phình đặc lại, dải gân kem bật căng, rồi da xám tràn từ chân lên như mực loang, jean xám đậm + bốt đen hiện ra, hơi nước phụt từ mọi đường nối. MÁY: lia vụt dọc thân.",
  "7.0–8.0s: cắt, đẩy vào mặt. HÀNH ĐỘNG: da phủ nốt chỗ đỏ cuối trên mặt: đúng khuôn mặt bình thản của người đó (tóc đen vuốt ngược, râu ngắn, hàm vuông); mắt mở phắt, lạnh, hơi nước phụt từ miệng. MÁY: đẩy nhanh vào cực cận đôi mắt.",
  "8.0–10.0s: cắt, góc giun cực thấp từ mặt đường, góc nhà đổ to ở tiền cảnh. HÀNH ĐỘNG: NGƯỜI KHỔNG LỒ trồi lên khỏi cột hơi nước, nhà chỉ tới đầu gối, sét vàng cuối cùng lách tách, anh bình thản nhìn xuống. Kết đúng @image_2. MÁY: lia chậm lên.",
 ],
 snd=('SOUND: a deafening flash crack and steam blast with heavy bass at 0s; whipping cables at 1s; bones snapping together and cracking at 2s; a deep explosion and shockwave at 4.5s; wet muscle snapping and steam hissing at 5.5s; a long steam exhale at 7s; thunder rumble at 8s.',
      'TIẾNG: tiếng loé nổ chát + hơi nước bùng trầm nặng ở 0s; cáp quất ở 1s; xương ráp phập + nứt rắc ở 2s; nổ trầm + sóng xung kích ở 4.5s; cơ bật ướt + hơi nước xì ở 5.5s; hơi nước thở ra dài ở 7s; sấm rền ở 8s.'),
))
P.append(dict(so='C4', ten='Đỡ tia (anh bỏ C3, C2 sang thẳng C4): quay về phía tia → đưa tay chắn (n34) → tia đập, xẻ đôi (n33) → dang tay, ánh sáng nuốt trọn (n35)', dau='cuoi-c2', cuoi='mg-35', video='clip-c4', nv=['to', 'dog'],
 ghi='Anh 18/12: bỏ C3, C2 sang thẳng C4. Ảnh đầu = ảnh cuối C2 (anh OK). Giữa clip đi qua 2 khung chắn anh duyệt: n34 (hai lòng bàn tay đẩy về phía tia đang tới) và n33 (tia xẻ đôi tại lòng bàn tay). Ảnh cuối = n35 (dang tay, ánh sáng nuốt trọn — anh dặn nuốt trọn rồi mới hết cảnh). 2 nhân vật (tia không tính).',
 mood=('fast, overwhelming, powerful', 'nhanh, áp đảo, mạnh'), light=GLARE, mp=MAP2,
 only=('Only these two characters.', 'Chỉ 2 nhân vật này.'), fx=BEAM,
 en=[
  "0.0–1.0s: exactly @image_1. NO pause: the colossus snaps his head north; at the far end of the avenue a white point swells into the beam racing toward him. CAMERA: whip push in.",
  "1.0–2.0s: hard cut, high aerial from behind his shoulders, the ruined city below. ACTION: he plants his boots wide and thrusts both huge open palms toward the incoming beam, steam streaming off his back. CAMERA: fast push down over his shoulder.",
  "2.0–3.0s: hard cut, close-up of his two open palms from behind, fingers spread. ACTION: the beam SLAMS into them, fingers bending back: one inverted black-and-white impact frame, a shockwave ring blasts through the clouds. CAMERA: hit-stop, then violent shake.",
  "3.0–4.0s: hard cut, high aerial from behind him. ACTION: the beam splits in two at his palms; two rivers of light tear past both his sides and carve burning trenches through the city, buildings peeling away. CAMERA: whip pan, shake.",
  "4.0–5.0s: hard cut, low behind his heels. ACTION: his boots slide back carving deep furrows in the asphalt, then dig in and stop. CAMERA: shake, tilt up.",
  "5.0–6.5s: hard cut, over the chained dog's shoulder, tiny between the giant's heels. ACTION: the two rivers of light roar past both sides of him; he stays untouched in the giant's shadow, ears blown back. CAMERA: push in.",
  "6.5–8.0s: hard cut, extreme close-up of the colossus's face in profile. ACTION: light burning his skin white, jaw clenched, calm cold eyes, sparks and steam blasting. CAMERA: fast push in.",
  "8.0–10.0s: hard cut, wide from behind him. ACTION: he spreads both arms wide and takes the full force; the light swells and swallows everything into white, only his dark silhouette with arms spread and drifting debris remain. Ends exactly as @image_2. CAMERA: slow pull back, hold.",
 ],
 vi=[
  "0.0–1.0s: đúng @image_1. KHÔNG dừng: người khổng lồ quay phắt đầu về phía bắc; cuối đại lộ một điểm trắng phình thành tia lao về phía anh. MÁY: đẩy vụt vào.",
  "1.0–2.0s: cắt, trên cao sau vai anh, thành phố đổ nát bên dưới. HÀNH ĐỘNG: anh đặt hai bốt rộng ra, đẩy thẳng hai lòng bàn tay khổng lồ về phía tia đang lao tới, hơi nước chảy khỏi lưng. MÁY: đẩy nhanh xuống qua vai.",
  "2.0–3.0s: cắt, cận hai lòng bàn tay nhìn từ sau, ngón xoè. HÀNH ĐỘNG: tia ĐẬP vào, ngón tay bị đẩy ngửa: 1 khung âm bản đen trắng, vòng xung kích nổ xuyên mây. MÁY: khựng, rồi rung dữ dội.",
  "3.0–4.0s: cắt, trên cao sau lưng anh. HÀNH ĐỘNG: tia xẻ đôi tại lòng bàn tay; hai dòng sáng sượt qua hai bên anh, cày hai rãnh cháy xuyên thành phố, nhà bong ra. MÁY: lia vụt, rung.",
  "4.0–5.0s: cắt, thấp sau gót chân. HÀNH ĐỘNG: hai bốt trượt lùi cày rãnh sâu trên mặt đường, rồi ghìm lại, dừng. MÁY: rung, lia lên.",
  "5.0–6.5s: cắt, qua vai chú chó bị xích bé xíu giữa hai gót người khổng lồ. HÀNH ĐỘNG: hai dòng sáng gầm qua hai bên nó; nó vẫn nguyên vẹn trong bóng người khổng lồ, tai bị thổi ngược. MÁY: đẩy vào.",
  "6.5–8.0s: cắt, cực cận mặt người khổng lồ nhìn nghiêng. HÀNH ĐỘNG: ánh sáng đốt trắng da, hàm siết, mắt bình thản lạnh, tia lửa + hơi nước phụt. MÁY: đẩy nhanh vào.",
  "8.0–10.0s: cắt, toàn cảnh sau lưng. HÀNH ĐỘNG: anh dang rộng hai tay đỡ trọn; ánh sáng phình lên nuốt tất cả thành màu trắng, chỉ còn bóng đen anh dang tay và mảnh vụn trôi. Kết đúng @image_2. MÁY: lùi chậm, giữ.",
 ],
 snd=("SOUND: steam hiss and a rising roar from the north at 0s; boots stomping at 1s; a massive bass impact with a sharp crack at 2s; tearing hiss of the split beam from 3s, buildings collapsing; boots grinding asphalt at 4s; howling wind at 5s; the roar peaking at 8s, then a ringing white silence at 9.5s.",
      "TIẾNG: hơi nước xì + tiếng gầm từ phía bắc dâng lên ở 0s; bốt dậm ở 1s; cú trầm cực nặng + nứt chát ở 2s; tiếng rít xé của tia bị chẻ từ 3s, nhà sập; bốt nghiến mặt đường ở 4s; gió rít ở 5s; tiếng gầm lên đỉnh ở 8s, rồi lặng ù trắng ở 9.5s."),
))

def build(p, lang):
    i = 0 if lang == 'en' else 1
    head = ("[CHARACTER LOCK] (copy exactly from the two images, never redesign, same design in every shot)" if lang == 'en'
            else "[KHOÁ NHÂN VẬT] (chép đúng 2 ảnh, không vẽ lại, giữ nguyên tạo hình mọi cảnh)")
    t = (glob(lang, p['mood'][i], p['light'][i], p['mp'][i]) + "\n" + head + "\n" + "\n".join(C[k][i] for k in p['nv']) + "\n" + p['only'][i] + "\n" + SET[i] + "\n" + p['fx'][i] + "\n\n"
         + ("[TIMESTAMPED CHOREOGRAPHY]\n" if lang == 'en' else "[KỊCH BẢN THEO GIÂY]\n") + "\n".join(p[lang]) + "\n\n"
         + ("[SOUND & EXCLUSION]\n" if lang == 'en' else "[TIẾNG & LOẠI TRỪ]\n") + p['snd'][i]
         + (" Sound effects only. No music, no voice, no dialogue.\n" if lang == 'en' else " Chỉ tiếng hiệu ứng. Không nhạc, không giọng, không thoại.\n") + EXC[i] + "\n")
    return t

kh = [{'so': 'C1', 'ten': 'Chắn đường + cắn tay + sét (anh đã OK)', 'giay': 10, 'nhip': 'nhịp 24 hình/giây', 'keys': ['mg-10'], 'video': 'clip-c1',
       'model': 'Kling 4.5 · nháp 480p', 'usd': 0.49, 'cau': 'Clip anh đã OK. Khung cuối (cột sét + hơi nước nhìn từ trên cao) làm ảnh đầu cho C2.', 'cau_en': '', 'tt': 'xong'}]
for p in P:
    en, vi = build(p, 'en'), build(p, 'vi')
    print(f"{p['so']}: EN {len(en)} · VI {len(vi)} ký tự")
    assert len(en) <= MAX, f"{p['so']} quá dài {len(en)}"
    assert len(p['en']) == len(p['vi']) == 8
    open(f"{D}/{p['so']}.en.txt", 'w', encoding='utf-8').write(en)
    open(f"{D}/{p['so']}.vi.txt", 'w', encoding='utf-8').write(vi)
    kh.append({'so': p['so'], 'ten': p['ten'], 'giay': GIAY, 'nhip': 'nhịp 24 hình/giây', 'keys': [p['dau'], p['cuoi']],
               'model': 'Kling 4.5 · nháp 480p · ảnh đầu + ảnh cuối', 'usd': round(GIAY * 0.049, 2), 'cau': vi, 'cau_en': en, 'tt': 'cho', 'ghi': p['ghi']})
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-1g_v3.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('2 phần mới:', round(2 * GIAY * 0.049, 2), 'USD')
