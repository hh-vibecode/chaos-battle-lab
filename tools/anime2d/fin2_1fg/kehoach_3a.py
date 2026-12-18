# Cảnh 3A "Cú đấm cuối" (kịch bản fin2-ket.md 3.1–3.4: Chaos gồng cú kết liễu, mọi tiếng tắt, nắm đấm rơi rất chậm → [flashback ảnh cũ Ep 0–1
# chèn lúc dựng, không phải Kling] → trắng xoá → nổ lan tới chân trời → khói tan: nắm đấm cắm NGAY CẠNH đầu Depressed, nửa mặt đất bên kia sập thành vực).
# Làm như 2C: mỗi phần 1 clip Kling 4.5, ≤2 nhân vật, ảnh đầu GPT, không ảnh cuối, KHÔNG ghi số đòn, mắt Chaos luôn TRẮNG, chỉ tiếng effect.
# Chất nối tiếp 2B / 2C: manga đen trắng, chỉ TÍM (mắt mèo) + ĐỎ (mây áo choàng, vệt đỏ, sét đỏ trong aura).
#   (anh 18/12 đổi) 3A1 mắt Chaos ánh bóng mèo → nhảy lên → tích lực → lao xuống (khung truyện đen trắng vẽ tay) → loé trắng (8s)
#   3AKU ký ức: 3 người bạn cười nói ở bàn ăn, Depressed không mặc áo Akatsuki (4s) · 3A2 vụ nổ (5s)
#   3A3 khói tan: đấm lệch → nửa đất sập vực → Chaos tan về Chill dạng thường, màu trở lại (8s, ảnh cuối KB05)
import json, os, sys, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '3a'); os.makedirs(D, exist_ok=True)
MAX, CANH = 4700, 'f2-3a'

def glob(giay, hai, mood):
    return (f"[GLOBAL VISUAL DIRECTION]\n@image_1 is the first frame: follow its exact art style and characters. {giay}-second 2D hand-drawn Japanese TV anime, hard cuts, {mood}, 16:9. "
            "BLACK-AND-WHITE manga look exactly like @image_1: greyscale flat cel shading, bold black ink outlines, big solid black masses, pale grey sky, few lines on bodies. "
            "The ONLY colours: glowing PURPLE only in the cat's ringed eyes, and BLOOD-RED (red clouds on his cloak, thin red streaks falling like rain, thin red lightning in the black aura). "
            "Never add other colours. The beast's eyes are always plain glowing WHITE, never purple.\n"
            "MOTION & CAMERA: real weight, gravity and inertia; dust, pebbles and debris react to the force. No morphing, same designs in every shot.\n"
            f"MAP: {hai}\n\n")

BEAST = ("- THE BEAST: a huge black furry monster with TWO arms (both always visible), wild black mane with white ink highlights, a WOLF-LIKE head with a LONG STRAIGHT NARROW MUZZLE ending in a black nose (NO horns, NO tusks, NOT a boar or pig), two tall upright pointed ears, "
         "small glowing WHITE eyes, a pale rope-like coil around his neck, torn white shirt shreds on his chest, massive muscles, black clawed hands, torn jeans, worn sneakers.")
CAT = ("- THE CAT: a grey striped tabby cat drawn in greyscale, battered and exhausted, half-open eyes that glow PURPLE with ringed pupils, torn long black high-collared cloak "
       "with red clouds. Same face in every close-up.")
SET = "SETTING: the bottom and rim of a huge crater in a ruined city, rubble, dust, pale grey sky. Only these two characters."
EXC_SND = "Sound effects only. No background music, no music, no voice, no dialogue, no singing."
EXC = "EXCLUDE: no colour except purple and red, no 3D, no photoreal texture, no text, no subtitles, no speech bubbles, no extra characters, no face change."

VI_CHUNG = ("[ĐỊNH HƯỚNG HÌNH ẢNH] @image_1 là khung đầu, theo đúng nét và nhân vật. Anime 2D vẽ tay kiểu TV Nhật, cắt cảnh, 16:9. Manga ĐEN TRẮNG như @image_1: tô xám phẳng, "
            "viền mực đậm, mảng đen lớn, trời xám nhạt, ít nét trên thân. Chỉ 2 màu: TÍM (chỉ ở mắt mèo) và ĐỎ (mây áo choàng, vệt đỏ rơi, sét đỏ mảnh trong aura đen). "
            "Mắt Chaos luôn TRẮNG, không bao giờ tím.\nCHUYỂN ĐỘNG & MÁY: có sức nặng, trọng lực, quán tính; bụi, sỏi, mảnh vỡ phản ứng theo lực. Không biến dạng.\n")
VI_NV = ("- CHAOS (con thú): quái thú lông đen khổng lồ, LUÔN ĐỦ 2 TAY, bờm đen ánh trắng, đầu SÓI mõm dài thẳng hẹp chóp mũi đen (KHÔNG sừng, KHÔNG nanh heo, không phải heo rừng), 2 tai nhọn dựng cao, mắt TRẮNG phát sáng, vòng dây thừng quanh cổ, "
         "mảnh áo trắng rách trên ngực, cơ bắp cuồn cuộn, tay vuốt đen, jean rách, giày cũ.\n"
         "- DEPRESSED (con mèo): mèo mướp xám tô xám, tơi tả kiệt sức, mắt hé phát sáng TÍM con ngươi vòng tròn, áo choàng đen cổ cao mây đỏ rách. Cận mặt giữ đúng mặt.\n"
         "BỐI CẢNH: đáy và miệng một hố khổng lồ giữa thành phố đổ nát, đá vụn, bụi, trời xám nhạt. Chỉ 2 nhân vật này.")
VI_TIENG = "Chỉ tiếng hiệu ứng. Không nhạc nền, không nhạc, không giọng, không thoại, không hát.\nLOẠI TRỪ: không màu nào ngoài tím và đỏ, không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt."

CHILL = ("- THE DOG-HEADED MAN (normal form, only at the very end): tall, orange-tan dog head, long blunt snout with a big black nose tip, two tall upright ears, calm half-lidded eyes, "
         "light grey knit sweater, pale blue rolled-up jeans, red and white sneakers.")
VI_CHILL = "- CHILL (dạng thường, chỉ ở cuối): người đầu chó cam vàng, mõm dài tù chóp mũi đen to, hai tai dựng cao, mắt lim dim bình thản, áo len xám nhạt, jean xanh nhạt xắn gấu, giày đỏ trắng."
FR = ("- THE THREE FRIENDS exactly as in @image_1: the orange-tan dog-headed man in a light grey sweater; the elegant WHITE female cat with blue eyeshadow, red lips and a big blue bow; "
      "the grey-and-orange striped tabby cat in a casual light hoodie, normal eyes, no cloak.")
VI_FR = "- BA NGƯỜI BẠN đúng @image_1: Chill đầu chó cam vàng áo len xám; mèo trắng thanh lịch mắt xanh, môi đỏ, nơ xanh lớn; Depressed mèo mướp áo hoodie sáng màu, mắt thường, KHÔNG áo choàng."

PH = {}
PH['3A1'] = dict(ten='(BẢN CŨ — chỉ GIỮ 0–1.5s cận mắt; từ 1.5s thay bằng 3A1b + 3A1c vì Chaos bị vẽ thành heo rừng) Mắt Chaos ánh bóng mèo nằm → nhảy vọt lên trời → tích lực vào tay → lao xuống (khung truyện đen trắng vẽ tay) → sát trúng thì loé trắng', giay=8, dau='dau-3a1',
  mood="cold and final, a silent wind-up, then a plunging finishing blow", lock=[BEAST, CAT], set=SET,
  hai="the cat lies at the bottom of the crater; the beast starts on the crater rim, leaps straight up into the sky and dives straight down onto the cat.",
  beats="""0.0–1.5s: exactly @image_1, instantly moving: extreme close-up of the beast's glowing white eye; in it, a tiny reflection of the cat lying broken at the bottom of the crater; the eye slowly narrows. CAMERA: slow push in.
1.5–3.0s: hard cut, wide low angle. ACTION: the beast crouches on the crater rim and leaps straight up into the sky in under half a second, the rim cracks into a ring, rubble blasts up. CAMERA: whip tilt up.
3.0–4.5s: hard cut, high in the grey sky, his silhouette against the clouds. ACTION: he pulls his right fist back; the black aura with thin red lightning swirls in and gathers into the fist, which swells with power. CAMERA: slow orbit, the air trembles.
4.5–7.0s: hard cut, the dive drawn as ROUGH BLACK-AND-WHITE HAND-DRAWN MANGA PANELS: sketchy brush ink, heavy screentone, thick speed lines, panel borders sliding past. ACTION: he plunges straight down fist first toward the cat, quick cuts between panels: the fist, his eyes, the cat growing closer below. CAMERA: plunging with him.
7.0–8.0s: hard cut, extreme close-up from the cat's view. ACTION: the fist is almost touching, filling the whole frame, then everything flashes pure white. CAMERA: still.""",
  snd="SOUND: low wind and a faint heartbeat at 0s; ground blast + launch whoosh at 1.5s; deep rumbling aura and crackling red lightning at 3s; rising roar of wind while diving at 4.5s; sudden total silence with a soft high ring at 7s.",
  vi_map="BẢN ĐỒ: mèo nằm dưới đáy hố; Chaos bắt đầu trên miệng hố, nhảy thẳng lên trời rồi lao thẳng xuống mèo.", vi_nv=VI_NV,
  vi="""0.0–1.5s: đúng @image_1, chuyển động ngay: cận cực sát mắt trắng phát sáng của Chaos; trong mắt có bóng nhỏ của mèo nằm tơi tả dưới đáy hố; mắt từ từ nheo lại. MÁY: đẩy chậm vào.
1.5–3.0s: cắt, toàn cảnh góc thấp. Chaos khuỵu trên miệng hố rồi nhảy vọt thẳng lên trời trong chưa tới nửa giây, miệng hố nứt thành vòng, đá bắn tung. MÁY: hất lên.
3.0–4.5s: cắt, trên cao giữa trời xám, bóng Chaos trên nền mây. Kéo nắm đấm phải ra sau; aura đen có sét đỏ cuộn vào, dồn hết vào nắm đấm, nắm đấm phình lên đầy lực. MÁY: xoay chậm quanh, không khí rung.
4.5–7.0s: cắt, cú lao xuống vẽ thành KHUNG TRUYỆN ĐEN TRẮNG VẼ TAY THÔ: nét cọ mực phác, tram dày, đường tốc độ đậm, viền khung truyện trượt qua. Chaos lao thẳng xuống, nắm đấm đi trước, cắt nhanh giữa các khung: nắm đấm, đôi mắt, mèo bên dưới gần dần. MÁY: lao theo.
7.0–8.0s: cắt, cận cực sát từ góc nhìn của mèo. Nắm đấm sắp chạm, lấp kín khung, rồi tất cả loé trắng. MÁY: đứng.""",
  vi_tieng="TIẾNG: gió nhẹ + nhịp tim khe khẽ 0s; đất nổ + vút lên 1.5s; aura rền trầm + sét đỏ lách tách 3s; gió gào dâng lên khi lao xuống 4.5s; im bặt, chỉ còn tiếng ù cao nhẹ 7s.")
# 3A1b / 3A1c không thấy mắt mèo → bỏ TÍM khỏi bảng màu (sổ lỗi 2C-C2: Kling gán màu nhấn cho nhân vật đang cận)
NOPU = ("BLACK-AND-WHITE manga look exactly like @image_1: greyscale flat cel shading, bold black ink outlines, big solid black masses, pale grey sky, few lines on bodies. "
        "The ONLY colour is BLOOD-RED (thin red lightning in the black aura, a few thin red streaks). NO purple anywhere in this clip. Never add other colours. The beast's eyes are always plain glowing WHITE.")
VINOPU = "Manga ĐEN TRẮNG như @image_1: tô xám phẳng, viền mực đậm, mảng đen lớn, trời xám nhạt. Chỉ 1 màu ĐỎ (sét đỏ mảnh trong aura, vài vệt đỏ). KHÔNG có tím trong clip này. Mắt Chaos luôn TRẮNG."
PH['3A1b'] = dict(ten='Trên trời: Chaos (SÓI) gồng tích lực vào nắm đấm, mây toạc thành vòng xoáy → lật đầu xuống → phóng thẳng xuống hố (nối sau 0–1.5s cận mắt của 3A1 cũ)', giay=5, dau='dau-3a1b',
  mood="overwhelming, menacing build-up of power, then an explosive launch", lock=[BEAST], set="SETTING: high in a pale grey sky torn into a ring-shaped cloud vortex; far below, a huge crater in a ruined city. Only the beast is seen (the cat is only a tiny far figure in the crater).",
  color=NOPU, vi_color=VINOPU,
  hai="the beast is high in the sky right above the crater; the cat lies at the bottom of the crater far below; the beast will dive straight down.",
  beats="""0.0–2.8s: exactly @image_1, instantly moving, a REAL HEAVY CHARGE: his whole body tenses and coils, the right fist drawn even further back; the black aura spirals in from the torn cloud ring and pours into the fist faster and faster, thin red lightning lashing around the knuckles, the fist swells; heavy shock rings pulse out from the fist, the cloud vortex spins and tears wider, dust and rubble far below are sucked up into the sky. CAMERA: close to him, a slow heavy orbit, the whole frame trembles with every pulse.
2.8–3.6s: hard cut, close-up of his wolf head in three-quarter profile (long straight muzzle, black nose): the white eyes narrow, the fangs bare; he flips head-down toward the crater. CAMERA: snap zoom in.
3.6–5.0s: hard cut, wide side view. ACTION: he kicks off the air and SHOOTS straight down fist-first, crossing the whole frame in under half a second, a white sonic ring bursts in the sky behind him with a black aura trail, the cloud vortex collapses into his wake. CAMERA: whip pan down.""",
  snd="SOUND: a deep growing rumble and crackling red lightning at 0s, a heavy pulsing thump with each shock ring; a sharp hiss at 2.8s; a sonic boom and a tearing whoosh at 3.6s.",
  vi_map="BẢN ĐỒ: Chaos trên trời ngay phía trên hố; mèo nằm dưới đáy hố rất xa bên dưới; Chaos sẽ lao thẳng xuống.", vi_nv=VI_NV.split("\n")[0] + "\nBỐI CẢNH: trên cao giữa trời xám toạc thành vòng xoáy mây; xa bên dưới là hố khổng lồ giữa thành phố đổ nát. Chỉ thấy Chaos (mèo chỉ là chấm nhỏ xa dưới hố).",
  vi="""0.0–2.8s: đúng @image_1, chuyển động ngay, TÍCH LỰC NẶNG THẬT: cả thân gồng cứng, co lại, nắm đấm phải kéo ra sau thêm nữa; aura đen xoáy vào từ vòng mây toạc, dồn vào nắm đấm mỗi lúc một nhanh, sét đỏ quất quanh khớp tay, nắm đấm phình lên; từng vòng chấn động nặng bật ra từ nắm đấm, vòng xoáy mây quay và toạc rộng thêm, bụi đá xa bên dưới bị hút ngược lên trời. MÁY: sát Chaos, xoay chậm nặng nề quanh, cả khung rung theo mỗi nhịp.
2.8–3.6s: cắt, cận đầu sói nghiêng 3/4 (mõm dài thẳng, mũi đen): mắt trắng nheo lại, nhe nanh; lật người chúi đầu xuống hố. MÁY: zoom giật vào.
3.6–5.0s: cắt, toàn cảnh ngang. Đạp vào không khí, PHÓNG thẳng xuống, nắm đấm đi trước, vượt hết khung trong chưa tới nửa giây, vòng nổ âm thanh trắng bùng trên trời phía sau kèm vệt aura đen, vòng xoáy mây sụp theo. MÁY: lia giật xuống.""",
  vi_tieng="TIẾNG: rền trầm lớn dần + sét đỏ lách tách 0s, mỗi vòng chấn động một tiếng thịch nặng; tiếng rít 2.8s; nổ âm thanh + vút xé gió 3.6s.")
PH['3A1c'] = dict(ten='Lao xuống: CẮT CHỚP QUA LẠI góc nhìn mèo dưới hố (nắm đấm lao tới, mỗi lần to hơn) ↔ cận mặt sói, nhanh dần → nắm đấm phủ kín → LOÉ TRẮNG (ký ức chèn đúng chỗ loé)', giay=5, dau='dau-3a1c',
  mood="unbearable tension, rapid-fire cutting faster and faster", lock=[BEAST], set="SETTING: the sky above the crater, rough black-and-white hand-drawn manga panels. The cat is NEVER shown: we only see through his eyes.",
  color=NOPU.replace("pale grey sky, few lines on bodies.", "rough hand-drawn manga panels: sketchy brush ink, heavy screentone, thick speed lines, panel borders."), vi_color=VINOPU.replace("trời xám nhạt.", "khung truyện vẽ tay thô: nét cọ mực phác, tram dày, đường tốc độ đậm, viền khung."),
  hai="the beast dives straight down from the sky; the cat lies on his back at the bottom of the crater looking straight up at him (POV shots look straight up).",
  beats="""0.0–1.0s: exactly @image_1, instantly moving: the wind tears at his mane, speed lines stream upward past him, the fist ahead crackles with red lightning. CAMERA: shaking, plunging with him.
1.0–4.4s: RAPID HARD CUTS ALTERNATING, faster and faster: (A) POV of the cat lying in the crater looking straight up: the giant black fist wrapped in black aura and red lightning rushing down at the camera, BIGGER and CLOSER every time we come back to it; (B) close-up of the beast's face diving (same wolf head: long straight muzzle, glowing white eyes, bared fangs, mane whipped back). The first cuts last about half a second, then each cut is shorter than the last; every cut is instantly readable, all in rough black-and-white manga panel style.
4.4–5.0s: hard cut, the last POV: the fist fills the entire frame, then everything flashes PURE WHITE and stays white. CAMERA: still.""",
  snd="SOUND: roaring wind and a heartbeat thumping faster and faster; a sharp whoosh on every cut, rising in pitch; at 4.4s sudden total silence with a soft high ring.",
  vi_map="BẢN ĐỒ: Chaos lao thẳng từ trời xuống; mèo nằm ngửa dưới đáy hố nhìn thẳng lên (cảnh góc nhìn mèo = nhìn thẳng lên trời).", vi_nv=VI_NV.split("\n")[0] + "\nBỐI CẢNH: bầu trời trên hố, khung truyện đen trắng vẽ tay thô. KHÔNG BAO GIỜ thấy mèo: chỉ nhìn qua mắt nó.",
  vi="""0.0–1.0s: đúng @image_1, chuyển động ngay: gió xé bờm, đường tốc độ chạy ngược lên, nắm đấm phía trước lách tách sét đỏ. MÁY: rung, lao theo.
1.0–4.4s: CẮT CHỚP QUA LẠI, nhanh dần: (A) góc nhìn của mèo nằm dưới hố nhìn thẳng lên: nắm đấm đen khổng lồ quấn aura đen + sét đỏ lao thẳng về máy, mỗi lần quay lại TO và GẦN hơn; (B) cận mặt Chaos đang lao (đúng đầu sói: mõm dài thẳng, mắt trắng phát sáng, nhe nanh, bờm hất ngược). Mấy lần cắt đầu khoảng nửa giây, sau đó mỗi lần ngắn hơn lần trước; lần nào cũng nhìn rõ, toàn bộ theo kiểu khung truyện đen trắng vẽ tay.
4.4–5.0s: cắt, góc nhìn mèo lần cuối: nắm đấm phủ kín khung, rồi tất cả LOÉ TRẮNG và giữ trắng. MÁY: đứng.""",
  vi_tieng="TIẾNG: gió gào + nhịp tim đập nhanh dần; mỗi lần cắt một tiếng vút cao dần; 4.4s im bặt, chỉ còn tiếng ù cao nhẹ.")
# 3AKU: anh 18/12 "ký ức chớp qua thôi, không cần 2s, phức tạp ra" → KHÔNG tạo clip; lúc ghép chèn ẢNH TĨNH out/fin2-1fg/3a/ku-l1.png ~0.5s giữa 2 loé trắng (hạt phim nhẹ).
PH['3A2'] = dict(ten='Vụ nổ: từ trắng xoá → vòm nổ bùng ra từ hố → sóng bụi chạy tới chân trời', giay=5, dau='dau-3a2no',
  mood="a world-shaking blast", lock=[], set="SETTING: a huge ruined city seen from far above. No characters visible.",
  hai="the crater is at the centre of the ruined city; the shockwave spreads out in every direction.",
  beats="""0.0–1.5s: exactly @image_1, instantly moving: a blinding white core bursts out of the crater and swells into a gigantic white-and-black explosion dome, thin red lightning inside. CAMERA: violent shake.
1.5–3.5s: hard cut, super wide aerial view. ACTION: a ring shockwave of dust races across the whole ruined city to the horizon, buildings blown flat one after another in the widening ring. CAMERA: still, slow pull back.
3.5–5.0s: hard cut, low angle far from the centre. ACTION: a towering wall of dust and debris rolls toward the camera and swallows the frame. CAMERA: shake.""",
  snd="SOUND: one massive explosion boom at 0s, a long rolling rumble at 1.5s, a roaring wind wall at 3.5s.",
  vi_map="BẢN ĐỒ: hố nằm giữa thành phố đổ nát; sóng nổ lan ra mọi hướng.", vi_nv="Không thấy nhân vật nào.",
  vi="""0.0–1.5s: đúng @image_1, chuyển động ngay: lõi trắng chói bùng ra từ hố, phình thành vòm nổ trắng đen khổng lồ, sét đỏ mảnh bên trong. MÁY: rung mạnh.
1.5–3.5s: cắt, toàn cảnh siêu rộng từ trên cao. Vòng sóng bụi chạy qua cả thành phố tới chân trời, nhà đổ nát bị thổi rạp lần lượt theo vòng lan rộng. MÁY: đứng, lùi chậm ra.
3.5–5.0s: cắt, góc thấp ở xa tâm nổ. Bức tường bụi và mảnh vỡ cuộn về phía máy, nuốt trọn khung hình. MÁY: rung.""",
  vi_tieng="TIẾNG: một tiếng nổ cực lớn 0s, tiếng rền cuộn dài 1.5s, tường gió gầm 3.5s.")
PH['3A3'] = dict(ten='Khói tan nhìn thẳng từ trên: Chaos đấm LỆCH, nắm đấm cắm cạnh đầu mèo → nửa đất bên kia sập thành vực → lông đen tan biến, Chill trở lại dạng thường (ảnh cuối = KB05)', giay=8, dau='dau-3a3', cuoi='kb05',
  mood="stunned stillness after the blast, then the rage fades", lock=[BEAST, CAT, CHILL], set=SET,
  color="Starts BLACK-AND-WHITE like @image_1 and ends in soft full COLOUR exactly like the final image: the colour flows back into the world as the rage fades.",
  hai="straight top-down view: the cat lies on his back in the middle, the beast kneels on the right with his fist buried in the ground just left of the cat's head; the abyss opens on the far left.",
  beats="""0.0–2.0s: exactly @image_1, instantly moving: thick smoke and dust slowly clear from the top-down view, revealing the beast's black fist buried deep in the ground right BESIDE the cat's head: he missed on purpose; the cat lies frozen, untouched. CAMERA: slow pull up.
2.0–3.5s: hard cut, close-up of the cat's face on the ground. ACTION: his purple eyes are wide and trembling, the huge black fist just beside his cheek, grit trickling down. CAMERA: still.
3.5–5.5s: hard cut, top-down view again. ACTION: one beat late, cracks race out from the fist and the whole far side of the ground breaks away and collapses into a bottomless black abyss, slabs tumbling into the dark; the side with the cat stays. CAMERA: completely still.
5.5–8.0s: same top-down view. ACTION: the beast's black fur, mane and aura crumble away like black ash and ink flakes carried off by the wind, colour slowly flows back into everything, and he becomes the normal dog-headed man kneeling beside the cat with his fist on the ground, exactly the final image. CAMERA: still, hold.""",
  snd="SOUND: wind and settling dust at 0s; trickling grit at 2s; deep cracking at 3.5s, then a huge rumbling collapse into the depths at 4s; a soft wind carrying ash away and a calm quiet at 5.5s.",
  vi_map="BẢN ĐỒ: nhìn thẳng từ trên xuống: mèo nằm ngửa ở giữa, Chaos quỳ bên phải, nắm đấm cắm xuống đất ngay bên trái đầu mèo; vực mở ra phía xa bên trái.", vi_nv=VI_NV + "\n" + VI_CHILL,
  vi="""0.0–2.0s: đúng @image_1, chuyển động ngay: khói bụi dày tan dần trong góc nhìn từ trên, lộ ra nắm đấm đen của Chaos cắm sâu xuống đất NGAY CẠNH đầu mèo: đấm lệch có chủ ý; mèo nằm đơ, không hề bị chạm. MÁY: kéo chậm lên.
2.0–3.5s: cắt, cận mặt mèo trên mặt đất. Mắt tím mở to run run, nắm đấm đen khổng lồ sát má, sạn đất lăn xuống. MÁY: đứng.
3.5–5.5s: cắt, lại nhìn từ trên. Trễ 1 nhịp, vết nứt chạy ra từ nắm đấm, cả nửa mặt đất phía xa gãy rời sập xuống vực đen sâu không đáy, từng tảng rơi vào bóng tối; nửa có mèo vẫn còn. MÁY: đứng yên hẳn.
5.5–8.0s: cùng góc từ trên. Lông đen, bờm và aura của Chaos vỡ vụn như tro mực đen bị gió cuốn đi, màu sắc từ từ trở lại khắp nơi, Chaos trở về Chill dạng thường quỳ cạnh mèo, nắm đấm vẫn trên đất, đúng ảnh cuối (KB05). MÁY: đứng, giữ.""",
  vi_tieng="TIẾNG: gió + bụi lắng 0s; sạn lăn 2s; tiếng nứt trầm 3.5s rồi tiếng sập rền dội xuống vực 4s; gió nhẹ cuốn tro đi, lặng yên 5.5s.",
  vi_color="Bắt đầu ĐEN TRẮNG như @image_1, kết thúc có MÀU mềm đúng ảnh cuối: màu trở lại khi cơn nộ tắt.")

kh = []
for k, p in PH.items():
    g = glob(p['giay'], p['hai'], p['mood'])
    if p.get('color'):   # thay câu "BLACK-AND-WHITE manga look..." bằng chỉ dẫn màu riêng
        i = g.index('BLACK-AND-WHITE'); j = g.index('MOTION & CAMERA')
        g = g[:i] + p['color'] + '\n' + g[j:]
    lock = p['lock'] if p['lock'] is not None else [FR]
    en = (g + "[CHARACTER LOCK] (copy exactly from @image_1, never redesign)\n" + ("\n".join(lock) + "\n" if lock else "") + p['set'] + "\n\n"
          + "[TIMESTAMPED CHOREOGRAPHY]\n" + p['beats'] + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + " " + EXC_SND + "\n"
          + (EXC if not p.get('color') else EXC.replace('no colour except purple and red, ', '')) + "\n")
    vc = VI_CHUNG if not p.get('vi_color') else VI_CHUNG.replace(VI_CHUNG[VI_CHUNG.index('Manga ĐEN TRẮNG'):VI_CHUNG.index('\nCHUYỂN ĐỘNG')], p['vi_color'])
    vi = (vc + p['vi_map'] + "\n\n[KHOÁ NHÂN VẬT] (chép đúng @image_1, không vẽ lại)\n" + p['vi_nv'] + "\n\n[KỊCH BẢN THEO GIÂY]\n" + p['vi']
          + "\n\n[TIẾNG & LOẠI TRỪ]\n" + p['vi_tieng'] + " " + VI_TIENG + "\n")
    print(k, len(en))
    assert len(en) <= MAX, f'{k} quá dài {len(en)}'
    open(f'{D}/{k}.en.txt', 'w', encoding='utf-8').write(en)
    open(f'{D}/{k}.vi.txt', 'w', encoding='utf-8').write(vi)
    keys = [p['dau']] + ([p['cuoi']] if p.get('cuoi') else [])
    row = {'so': k, 'ten': p['ten'], 'giay': p['giay'], 'nhip': 'nhịp 24 hình/giây', 'keys': keys,
           'model': 'Kling 4.5 · nháp 480p · ' + ('ảnh đầu + ảnh cuối' if p.get('cuoi') else 'chỉ ảnh đầu'), 'usd': round(p['giay'] * 0.049, 2), 'cau': vi, 'cau_en': en, 'tt': 'cho',
           'ghi': 'Không ghi số đòn. Mắt Chaos trắng.'}
    if os.path.exists(f'{D}/{k}.mp4'): row['video'] = f'clip-{k.lower()}'
    kh.append(row)
KH = os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-3a.json')
json.dump(kh, open(KH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# Tự đẩy kế hoạch lên Lab (chỉ các phần đã có ảnh đầu trên Lab: truyền tên phần qua tham số, vd `kehoach_3a.py 3A1`).
chon = sys.argv[1:] or list(PH)
json.dump([r for r in kh if r['so'] in chon], open(KH + '.lab.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
NODE = [r'D:\Microsoft VS Code\Code.exe'] if os.name == 'nt' else ['node']
r = subprocess.run(NODE + ['lab/studio.js', 'kehoach', CANH, KH + '.lab.json'], cwd=os.path.join(ROOT, '..', 'meme-anime-lab'),
                   env={**os.environ, 'ELECTRON_RUN_AS_NODE': '1'}, capture_output=True, text=True, encoding='utf-8', errors='replace')
print('Lab:', (r.stdout + r.stderr).strip().splitlines()[-1:] or r.returncode)
