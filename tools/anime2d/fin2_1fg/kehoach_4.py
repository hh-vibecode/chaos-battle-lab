# Cảnh 4A + 4B + 4C (anh 19/12). Thứ tự: 4A giấy (Pain chìa mảnh, Friend hiện sau lưng) → 4A-1 xúc tu đâm, cuốn mảnh, biến mất, Chill nằm lại → 4A-2 Pain ôm bạn hét
#   → 4B giấy (xích ký ức nứt, mỗi con 1 cảnh động 2s, zoom vào mắt Chud, 2 khung meme ngước lên) → 4C-1 Friend cười, nổ aura → 4C-2 hấp thụ mảnh cuối, biến thân → 4C-3 áp lực, xúc tu giáng, đen màn.
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_4.py [--thu] [--anh 4A-1,4C-2,…|het] [--clip 4A-1,…]   (--thu = chỉ in + ghi câu lệnh, không đẩy Lab)
# Tạo clip (CHỈ khi anh gật): node tools/x/kling.js --start <dau> [--end <cuoi>] --prompt-file out/fin2-1fg/4/<số>.en.txt --dur <giây> --out out/fin2-1fg/4/<số>.mp4 --go
import itertools, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kehoach_1cd import LOOK, DOG, CAT, lab, ROOT, MAX
O = os.path.join(ROOT, 'out', 'fin2-1fg'); D = os.path.join(O, '4'); os.makedirs(D, exist_ok=True); GIA = .049
EXC = ("Sound effects only. No background music, no music, no voice, no dialogue, no singing.\n"
       "EXCLUDE: 3D, photoreal texture, glossy bloom, text, subtitles, extra characters, extra limbs, face change, magic circles, pink light, gore.")
SHADE = ("- THE SHADOW: a colossal pitch-black cat-eared creature, two pointed ears, body one solid black mass with a thin red rim, NO eyes, only two crooked white toothy grins one above the other. Bigger than buildings. Long black tentacles grow from its body.")
TRUE = ("- ITS TRUE FORM (copy @image_{n} exactly): shaggy spiky pure black fur like a giant cloak with jagged white outline strokes, two pointed ears, one round YELLOW eye on its left side and one round PINK eye, tiny pupils, one enormous thin crescent grin full of small white teeth.")
SHARD = "- THE SHARD: a long dark violet crystal with one small yellow ring and one small pink ring on it, thin purple glow."
Q4 = ("- THE FOUR (always seen from behind or three-quarter back, exactly as in @image_1): a man with short dark hair, an entirely black cat in a smooth black bat mask (no white on its face, black paws), a grey-brown striped tabby cat with a black headband and a sword, a small fluffy entirely black cat. All wear long black coats with red clouds. Each stands ALONE at their own spot far apart (man on the left rubble, masked cat on a rooftop edge, small cat in the empty road, headband cat on a utility pole at the right); they never gather. They only look up, they never fight.")
P = {
 'f2-4a/giay': dict(so='4A (kịch)', ten='Pain nhận ra, chìa mảnh ghép cho Chill', giay='4a/4a-giay.mp4', nhip=[
   (0, 1.75, "Màn mở. Pain Cat gục đầu, Chill đứng cạnh.", "Sân khấu giấy, đứng yên"),
   (1.75, 3.25, "Pain ngẩng lên: nó đã nhận ra mọi thứ.", "Đứng yên"),
   (3.25, 5.5, "Pain lật sang dáng chìa hai tay, rút mảnh ghép tím từ trong người ra.", "Đứng yên, mảnh treo trên sợi chỉ"),
   (5.5, 7.25, "Chill cúi xuống, đưa tay định nhận.", "Đứng yên"),
   (7.25, 11.0, "Đèn sân khấu tối sầm, nhạc tắt. Friend trồi lên ngay sau lưng Pain, hai nụ cười.", "Đứng yên, cả sân rung nhẹ"),
   (11.0, 12.0, "Xúc tu bật ra đâm tới, khung chớp qua lại giấy ↔ anime rồi vào thẳng 4A-1.", "Chớp qua lại, không khép màn")]),
 'f2-4a/1': dict(so='4A-1', ten='Xúc tu đâm xuyên Chill, cướp mảnh ghép', dau='4a/dau-4a1c.png', cuoi='4a/dau-4a1d.png', lock=[DOG, CAT, SHARD],
  map="the black tentacle comes from the UPPER LEFT; the dog stands right behind the cat's back and shields him; the cat kneels on the RIGHT. Crater in a ruined city, low yellow sun on the left.",
  nhip=[
   (0.0, 1.1, "Xúc tu đã xuyên qua người Chill, ngay sau lưng Pain. Màu đỏ toé tung, khựng lại.", "Sát, nghiêng, giật mạnh rồi khựng", "exactly @image_1, the hit has JUST landed: red ink splashes burst outward in both directions, his sweater and the cat's cloak whip in the shockwave, dust ring, then a short hard freeze. CAMERA: violent jolt, then locked."),
   (1.1, 1.9, "Khung hai màu: bóng đen trên nền đỏ.", "Đứng hình", "the whole frame flips to a two-colour impact frame: pure black silhouettes on flat red, thin white cracks of light along the tentacle, one inverted flash. CAMERA: locked."),
   (1.9, 3.2, "Cận mặt Pain quay lại, mắt mở to, sững sờ.", "Cận mặt, đẩy vào chậm", "hard cut, tilted close-up of the cat's face turning back over his shoulder: ringed eyes widen, mouth falls open, one red drop runs down his cheek. CAMERA: slow push in, everything else still."),
   (3.2, 4.6, "Xúc tu rút phắt ra. Một xúc tu khác quấn lấy mảnh ghép, giật khỏi tay Pain.", "Cận bàn tay, quật theo mảnh", "hard cut, close-up of the cat's two paws holding the glowing shard. A second black tentacle whips in, coils around the shard in under half a second and rips it out of his grip; the first one has already pulled back out of frame. CAMERA: whip pan up after the shard."),
   (4.6, 5.8, "Các xúc tu cuốn mảnh tím vút lên mây, tan thành khói đen, biến mất.", "Sát đất, hất lên trời", "hard cut, low angle to the sky. The tentacles shoot up with the purple glint into the torn clouds, dissolve into black smoke and are gone; the sky closes. CAMERA: fast tilt up, then stop."),
   (5.8, 8.0, "Chill nằm lại một mình với vết thương, khói mỏng bay lên, bụi lắng xuống.", "Cao, rất rộng, lùi chậm", "hard cut, high wide shot ending exactly as @image_2: the dog lies alone on his back on the crater floor, eyes closed, sweater torn, thin smoke drifting away, dust slowly settling. Nobody else in this shot. CAMERA: very slow pull back.")],
  snd="SOUND: one heavy wet-cloth impact and deep boom at 0s; a hollow ringing hush at 1.1s; near silence; fast whip cracks and a crystal chime at 3.4s; rushing air upward at 4.6s; then only wind and small falling stones."),
 'f2-4a/2': dict(so='4A-2', ten='Pain ôm bạn, hét lên', dau='4a/dau-4a2.png', lock=[DOG.replace('calm half-lidded eyes, tiny smirk even while fighting', 'eyes CLOSED, faint peaceful smile, body completely limp, he never moves') , CAT],
  map="the cat kneels on the left and holds the dog in his arms at the bottom of a dark crater; only these two.",
  nhip=[
   (0.0, 1.6, "Pain ôm chặt Chill, ngửa mặt lên trời hét, nước mắt chảy.", "Cận, đẩy vào mặt Pain", "exactly @image_1, instantly moving: the cat throws his head back and screams at the sky, shoulders shaking, tears streaming and flying off, cloak shreds and embers blowing. CAMERA: push in to his face, slight handheld shake."),
   (1.6, 3.0, "Tiếng hét thành sóng chấn: sỏi đá quanh hai đứa nhấc khỏi mặt đất, vết nứt lan ra.", "Rất thấp, sát đất", "hard cut, camera at ground level beside them. The force of the scream ripples outward: pebbles and slabs lift off the ground, cracks race toward the lens, dust blown flat. CAMERA: low, shaking."),
   (3.0, 5.0, "Máy vọt thẳng lên cao: hai đứa bé xíu giữa hố khổng lồ, mây đỏ xoáy lại.", "Từ trên cao, lùi nhanh lên trời", "hard cut to a straight top-down view flying upward fast: the two become a tiny dot in the middle of an enormous black crater, red clouds close in around the edges of the frame. CAMERA: rapid vertical pull up, slowing at the end.")],
  snd="SOUND: roaring wind rising like a howl; cracking stone and rattling pebbles at 1.6s; a deep low boom at 3s, wind fading into emptiness."),
 'f2-4b/giay': dict(so='4B (kịch)', ten='Xích ký ức nứt vỡ, từng con nhớ lại', giay='4b/4b-giay.mp4', nhip=[
   (0, 2.0, "Cả bọn (không áo mây đỏ) đứng tối om sau một sợi xích, xích nứt đỏ theo từng phách.", "Sân khấu trong miệng Friend, mắt Friend nhắm"),
   (2.0, 2.75, "XÍCH ĐỨT TUNG. Mắt Friend bật mở.", "Loé trắng"),
   (2.75, 4.75, "Catvader: tấm Supreme giả đẩy Grumpy rơi xuống dung nham, lật ra là Friend, Catvader trồi lên.", "Cảnh động 2 giây, quét ngang sang"),
   (4.75, 6.75, "Bat Cat (gốc Batman): hẻm tối, bố mẹ lần lượt gục, chuỗi ngọc trai đứt văng, bầy dơi bay qua, Friend cười phía sau.", "Cảnh động 2 giây, quét ngang sang"),
   (6.75, 8.75, "Ninja Cat: làng đổ nát cháy âm ỉ, gia tộc nằm rạp. Lùi ra: nó đứng trên cột điện trước làng nhìn vào, Friend cười sau khói.", "Cảnh động 2 giây, lùi máy"),
   (8.75, 10.75, "Mlem bé nằm trong nôi, xúc tu Friend cuốn lấy lôi đi, bố mẹ với theo không kịp.", "Cảnh động 2 giây, quét ngang sang"),
   (10.75, 12.75, "Chud: cảnh sát còng tay áp giải vào xe, Friend đã ngồi sẵn ghế lái.", "Cảnh động 2 giây"),
   (12.75, 14.0, "Zoom thẳng vào mắt Chud, trong con ngươi mở ra chiến trường.", "Zoom một mạch, con ngươi nở đầy màn"),
   (14.0, 15.75, "Lướt nhanh 2 khung: Buff Doge, Cheems, OIA Cat → Samurai, This Is Fine, Catvader. Mỗi con một chỗ, khựng lại rồi ngước lên trời.", "Mỗi khung gần 1 giây, quét ngang"),
   (15.75, 16.65, "Vừa ngước lên thì khung chớp qua lại giấy ↔ anime, vào thẳng 4C-1.", "Chớp qua lại")]),
 'f2-4c/1': dict(so='4C-1', ten='Friend trên trời bật cười, nổ aura', dau='4c/dau-4c0d.png', lock=[Q4, SHADE, SHARD],
  map="the four are scattered far apart across the lower part of the frame and look up to the UPPER RIGHT, where the shadow leans out of the torn clouds.",
  nhip=[
   (0.0, 1.6, "Nhìn từ dưới lên: mỗi đứa một chỗ (Chud mỏm đá, Bat Cat nóc nhà, Mlem giữa đường, Ninja trên cột điện), Friend chồm ra khỏi mây.", "Sát đất ngước lên, trôi chậm", "exactly @image_1, instantly moving: coats and headband ribbons snap in the wind, clouds spiral, dust streams past, the shadow leans further down out of the sky. The four stand frozen, heads up. CAMERA: low, slow drift to the right."),
   (1.6, 3.2, "Friend bật cười tà ác: hai hàm răng ngoác rộng dần, cả thân rung lên.", "Cận hai nụ cười, nghiêng, rung", "hard cut, tilted close-up: the two white grins stretch wider and wider across pure blackness, the teeth open and shut, its whole body heaves with laughter, each heave shaking the clouds. CAMERA: creeping push in, shaking with every heave."),
   (3.2, 4.6, "NỔ AURA: luồng khí đen viền đỏ bùng ra từ người nó, xé toạc mây thành một vòng khổng lồ.", "Toàn cảnh rất rộng, giật lùi", "hard cut, extreme wide shot over the ruined city: a black aura edged with jagged red lightning explodes out of the shadow, the clouds are blown open into one gigantic ring, rooftops tear off. CAMERA: jerks back, violent shake. FX: one inverted black-and-white frame at the burst."),
   (4.6, 6.0, "Sóng khí quật xuống đất, Chud giơ tay che mặt, áo bay ngược. Ánh đỏ từ khắp thành phố bị hút lên trời.", "Sau lưng Chud, đá bay qua máy", "hard cut, low behind the man alone on his rubble: the blast wave hits, his coat whips back, he braces and slides, one arm shielding his face, the others only tiny far-away figures at their own spots, debris flies past the lens; then thin red streams of light rise from the whole city and are sucked up toward the shadow. CAMERA: low behind him.")],
  snd="SOUND: howling wind, coats flapping; deep thunder-like pulsing rumble from 1.6s, beating like laughter; huge explosion at 3.2s; shockwave and debris; rising electric suction at 5s."),
 'f2-4c/2': dict(so='4C-2', ten='Hấp thụ mảnh cuối, biến thân', dau='4c/dau-4c1.png', cuoi='4c/dau-4c2c.png', lock=[SHADE, SHARD, TRUE.format(n=2), "- AT THE VERY END ONLY: the four tiny figures in long black coats with red clouds standing far apart at the bottom, exactly as in @image_2. No other animals."],
  map="close on the shadow's chest and grins at first; the last shot shows the true form on the RIGHT in front of the blood-red moon.",
  nhip=[
   (0.0, 1.3, "Xúc tu ấn mảnh tím vào ngực Friend, mảnh chìm hẳn vào trong.", "Cận, chúi theo mảnh", "exactly @image_1, instantly moving: the tentacle drives the glowing shard into the black chest, it sinks in like into tar, the purple light swallowed. CAMERA: fast push toward the shard."),
   (1.3, 2.5, "Vết nứt tím chạy khắp thân, tia sáng đỏ từ mọi phía bị hút vào.", "Lướt dọc thân, rất gần", "hard cut, extreme close-up gliding along the black body: violet cracks race across it, red streams of light pour in from every side, the surface swells and pulses. CAMERA: fast glide."),
   (2.5, 4.0, "Thân nổ bung: gai lông đen xé ra, viền trắng răng cưa, xúc tu mọc tua tủa.", "Thấp, giật lùi, rung mạnh", "hard cut, low angle: the body bursts outward, black fur spikes tear through with jagged white edges, new tentacles erupt, a pillar of black aura shoots into the sky. CAMERA: thrown backwards, heavy shake. FX: two inverted impact frames."),
   (4.0, 5.2, "Đen kịt. Con mắt vàng bật mở, rồi con mắt hồng.", "Cực cận, đứng yên", "hard cut to pure black. One round YELLOW eye snaps open, then one round PINK eye, tiny pupils shrink and look straight down at us. CAMERA: locked."),
   (5.2, 7.0, "Dạng tà ác thật sự đứng lên trước trăng máu, to hơn cả thành phố.", "Sát đất ngước lên, lùi ra", "hard cut, street level looking up: the true form rises to its full height, the crescent grin splitting across its face, tentacles curling up around the blood-red moon. Ends exactly as @image_2. CAMERA: slow pull back, tilted.")],
  snd="SOUND: wet thud and muffled chime at 0.6s; cracking like ice and electric suction at 1.3s; enormous explosion at 2.5s; sudden silence at 4s with two sharp clicks; a deep endless growl and distant thunder from 5.2s."),
 'f2-4c/3': dict(so='4C-3', ten='Áp lực đè cả chiến trường, đen màn', dau='4c/dau-4c2c.png', lock=[TRUE.format(n=1), Q4.replace("(always seen from behind or three-quarter back, exactly as in @image_1)", "(always seen from behind, standing upright, exactly as in @image_1)").replace("man on the left rubble, masked cat on a rooftop edge, small cat in the empty road, headband cat on a utility pole at the right", "man on the left rubble, masked cat far left, small cat in the road, headband cat on the right rubble") + " No other animals, no dogs."],
  map="the true form on the RIGHT towers over the ruined avenue; the four stand far apart along the bottom edge, backs to us.",
  nhip=[
   (0.0, 1.3, "Nó gầm, gai lông dựng ngược, vòng áp lực ép xuống cả con phố.", "Sát đất, rung", "exactly @image_1, instantly moving: the white jagged outlines flare, fur spikes stand up, tentacles thrash, the air bends and presses down on the street. CAMERA: low, trembling."),
   (1.3, 2.7, "Mặt đường lún nứt, cả bọn bị ép quỵ xuống.", "Sau lưng, thấp", "hard cut, low behind the man with the other three far away at their own spots: an invisible weight drops, the road sinks and cracks in a wide dent, each of them is forced down onto one knee where they stand, pebbles pressed flat. CAMERA: drops with them."),
   (2.7, 3.9, "Một xúc tu khổng lồ giương cao che mất trăng máu.", "Hất ngước lên", "hard cut, looking straight up: one colossal black tentacle rises and blots out the blood-red moon, its shadow falling over us. CAMERA: whip tilt up, then still."),
   (3.9, 5.0, "Xúc tu giáng thẳng vào máy. ĐEN MÀN.", "Đòn đập vào ống kính", "it slams straight down INTO the camera in under half a second, speed lines, the frame is swallowed by solid black and stays black until the end.")],
  snd="SOUND: distorted giant roar; crushing low pressure hum and cracking asphalt at 1.3s; everything goes quiet at 2.7s; a falling whoosh, one colossal slam at 4.2s, then silence."),
}
def chay():
    thu = '--thu' in sys.argv; anh = sys.argv[sys.argv.index('--anh') + 1].split(',') if '--anh' in sys.argv else []; tong = 0; CLIP = sys.argv[sys.argv.index('--clip') + 1].split(',') if '--clip' in sys.argv else []
    for canh, nhom in itertools.groupby(P.items(), lambda kv: kv[0].split('/')[0]):
        rows = []
        if not thu: lab('hoc', canh, 'lo-1,danh-1,ban-3,bien-1')
        for ma, p in nhom:
            duoi = ma.split('/')[1]; N = p['nhip']; giay = N[-1][1]; assert all(a[1] == b[0] for a, b in zip(N, N[1:])), 'mốc giây hở ' + p['so']
            row = dict(so=p['so'], ten=p['ten'], giay=giay, keys=[], tt='cho', tl=[{'tu': n[0], 'den': n[1], 'ke': n[2], 'may': n[3]} for n in N]); dua = lambda muc, f, ten: lab('dua', canh, muc, os.path.join(O, f), '--ten', ten) if p['so'] in anh or 'het' in anh else None
            if 'giay' in p:
                row.update(model='Sân khấu giấy', usd=0, video=(mg := 'doan-' + duoi if duoi.startswith('giay') else 'doan-giay')); print(p['so'], len(N), 'nhịp /', giay, 's · miễn phí')
                if not thu: dua(mg, p['giay'], 'Đoạn kịch ' + (p['so'] if mg != 'doan-giay' else p['so'][:2]))
            else:
                en = (f"[GLOBAL VISUAL DIRECTION]\n" + ('The provided END image is the last frame, there is no start image' if not p['dau'] else '@image_1 is the first frame' + (' and @image_2 the last frame' if p.get('cuoi') else '')) + f": keep the CHARACTERS exactly as drawn there (faces, colours, outfits, proportions) and follow the art style; everything else (background, rocks, effects, camera, composition) is only a guide and may change freely to fit the action. {giay:g}-second " + p.get('look', LOOK) + "\nSCREEN DIRECTION: " + p['map'] + "\n\n[CHARACTER LOCK] (nobody else appears)\n" + '\n'.join(p['lock'])
                      + "\n\n[TIMESTAMPED CHOREOGRAPHY]\n" + '\n'.join(f"{n[0]:.1f}–{n[1]:.1f}s: {n[4]}" for n in N) + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + ' ' + EXC + '\n'); assert len(en) <= MAX, (p['so'], 'quá dài', len(en))
                open(f"{D}/{p['so']}.en.txt", 'w', encoding='utf-8').write(en); usd = round(giay * GIA + 1e-9, 2); tong += usd; print(p['so'], len(en), 'ký tự ·', len(N), 'nhịp /', giay, f's · ${usd:.2f}')
                co = lambda f: f and os.path.exists(os.path.join(O, f))          # (19/12) chưa có khung (chờ khung cuối clip trước) → vẫn lên Lab, ghi 'chờ'
                row.update(model='Kling 4.5 · nháp 480p', usd=usd, cau_en=en, keys=(['dau-' + duoi] if co(p['dau']) else []) + (['cuoi-' + duoi] if co(p.get('cuoi')) else []))
                if p['dau'] and not co(p['dau']): row['ten'] += ' · khung đầu: ' + p.get('cho', 'chờ clip trước xong')
                if not thu and co(p['dau']): dua('dau-' + duoi, p['dau'], 'Khung đầu ' + p['so'])
                if not thu and co(p.get('cuoi')): dua('cuoi-' + duoi, p['cuoi'], 'Khung cuối ' + p['so'])
                clip = f"{D}/{p['so']}.mp4"                                      # clip Kling đã tạo: --clip 4A-1,… = đẩy bản mới; đã có file thì luôn gắn vào phân đoạn
                if os.path.exists(clip):
                    row['video'] = 'doan-' + duoi
                    if not thu and p['so'] in CLIP: lab('dua', canh, 'doan-' + duoi, clip, '--ten', 'Clip ' + p['so'], '--ghi', 'Kling 4.5 · nháp 480p', '--usd', str(usd))
            rows.append(row)
        if not thu: f = f'{D}/{canh}.lab.json'; json.dump(rows, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); lab('kehoach', canh, f)
    print(f'Tổng Kling: ${tong:.2f}')
if __name__ == '__main__': chay()
