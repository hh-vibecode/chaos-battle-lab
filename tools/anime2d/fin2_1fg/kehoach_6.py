# Cảnh 6A → 6E, hồi kết (anh 19/12: "làm xong chủ động build luôn kịch bản các thứ cho phần 6"). Bám NGUYÊN VĂN kịch bản anh viết 14/12 + 16/12 (prompts/kich-ban/fin2-ket.md, cảnh 6).
# Luật như phần 5: khung đầu = ĐỀ MỞ (trước khi ra đòn, sạch hiệu ứng), KHÔNG ảnh cuối, hiệu ứng để Kling tự vẽ, 1 khung tối đa 2 nhân vật, nhân vật mới hiện ra → clip mới.
# (anh 19/12) 1 nhân vật xuyên suốt = NỐI: 6B-1→6B-2, 6B-3→6C-1, 6D-1→6D-2 chạy TUẦN TỰ, clip sau `kling.js --noi-tu 6/<trước>.mp4` (khung `dau` của nó chỉ để tham khảo). Còn lại vẽ khung mới (đổi nhân vật / bối cảnh).
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_6.py [--thu] [--anh 6A-1,…|het] [--clip …]
# Tạo clip (CHỈ khi anh gật): node tools/x/kling.js --start out/fin2-1fg/<dau> --prompt-file out/fin2-1fg/6/<số>.en.txt --dur <giây> --out out/fin2-1fg/6/<số>.mp4 --go
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kehoach_4 as k4, kehoach_5 as k5                                  # k5 đặt sẵn LOOK không mặt trời thừa
from kehoach_5 import CLAP, NINJA, DOGE
NINJA = NINJA.replace('a metal plate', 'a plain metal plate with no symbol'); assert 'no symbol' in NINJA
# (anh 19/12, ảnh mẫu màu ref/fin2/mau_dep_mau.webp) Depressed = mèo mướp NÂU NHẠT dịu, KHÔNG cam rực, KHÔNG mảng đen kiểu tam thể
PAIN = ("- THE TABBY CAT: soft light-brown tabby cat standing upright, muted tan and caramel fur with darker brown stripes, cream muzzle and chin, pink inner ears, white whiskers, NOT bright orange, NO black patches, sad half-closed glowing purple eyes with ripple rings, long black high-collared cloak with red lining and red clouds outlined in white. TWO ears, TWO paws. Same face in every close-up. A plain white bandage is wrapped around his forehead.")
k4.D = D = os.path.join(k4.O, '6'); os.makedirs(D, exist_ok=True)
k4.EXC = k5.k4.EXC
_l = "LIGHT: blood-red sky with dark torn clouds, purple-black ruined concrete, low yellow side light coming from off screen, no sun in the sky, thin yellow rim light."
assert _l in k4.LOOK
BM = k4.LOOK.replace(_l, "LIGHT: the storm is over, calm early dawn, deep violet sky melting into warm gold near the horizon, purple-grey ruins, soft golden rim light, no red sky.").replace("High speed, no standing still.", "Slow, tender, calm movement, cloth and dust drifting.")
assert BM.count("calm early dawn") == 1 and "Slow, tender" in BM
# (anh 19/12) Từ lúc Boxing Cat xuất hiện (6B-1) tới khi Friend bị dịch chuyển đi (hết 6C-3) = ĐEN TRẮNG kiểu Chill hoá Chaos (kehoach_2c); 6D trở lại màu thường.
BW = k4.LOOK.replace(_l, "BLACK-AND-WHITE manga look like the Chaos fight: greyscale flat cel shading, big solid black masses, pale grey sky with flat white cloud bands. The ONLY colours: the boxer cat's glossy RED gloves and soft pale GOLD glow; everything else, the giant, the sphere, the ground and the other cats, in greyscale. Never add other colours. No floating coins, medallions, emblems or symbols.")
assert BW.count("BLACK-AND-WHITE") == 1
GIANT = ("- THE GIANT: shaggy spiky pure black fur with jagged white outline strokes, two pointed ears, one round YELLOW eye on its left side and one round PINK eye, tiny pupils, one enormous thin crescent grin full of small white teeth, smooth black tentacles. Colossal as a mountain.")
SEAL = "- THE SEAL: glowing gold bands of carved symbols that wrap around the stone sphere."
CAU2 = "- THE SPHERE: a colossal rough stone sphere as tall as a mountain, floating high in the sky, wrapped in glowing gold seal bands, the giant locked inside it; black tentacles push out through its cracks."
CAU = "- THE SPHERE: a colossal rough stone sphere as tall as a mountain, the giant is locked inside it."
BOX_T = "- THE BOXER CAT (copy @image_1 exactly): compact sturdy orange-cream tabby cat standing on his hind legs, head about one quarter of his height, broad chest and shoulders, never tall or lanky, calm half-lidded fearless eyes, small pink nose, white muzzle, pure white chest and belly, soft orange stripes on the arms, white feet. Glossy red boxing gloves with short white cuffs on both front paws. A long white training towel draped around the back of his neck and shoulders, flowing behind him like a short cape when he moves. No other clothes. Two arms, two gloves, two legs."
BOX = "- THE BOXER CAT (copy @image_1 exactly): compact sturdy orange-cream tabby cat standing on his hind legs, head about one quarter of his height, broad chest and shoulders, never tall or lanky, calm half-lidded fearless eyes, small pink nose, white muzzle, pure white chest and belly, soft orange stripes on the arms, white feet. Glossy red boxing gloves with short white cuffs on both front paws. No towel, nothing around his neck. No other clothes. Two arms, two gloves, two legs."
# (anh 19/12 tối) 6B–6C LÀM LẠI CÓ MÀU (bỏ đen trắng), nét chất lượng; quả cầu LUÔN có băng phong ấn vàng như 6A-8; chạy luôn trái → phải, không quay lưng (bản nối khung cuối bị chạy ngược).
CAU3 = "- THE SPHERE (the same in every shot): a colossal rough magenta stone sphere as tall as a mountain, floating above the ground, wrapped in several glowing GOLD seal bands covered in carved symbols that are ALWAYS clearly visible; a few black tentacles writhe out between the bands; the giant is locked inside."
DIR = "SCREEN DIRECTION: the boxer cat ALWAYS travels from LEFT to RIGHT. When he walks or runs he is seen in side profile from his left side or from the front, head and chest leading the way; never seen from behind, never moving backwards."
AURA = "- HIS AURA: a pale gold aura around his body that spreads out in rings; anything that touches it turns to dust instantly."
LOOK_Q = k4.LOOK + " QUALITY: high-quality key animation like the best fight episode of a top TV anime: crisp clean lineart with varied line weight, sharp two-tone cel shading, dramatic lighting, smooth detailed motion."
CHILL = "- THE TAN DOG: tall cartoon dog-man, long blunt muzzle with one big solid black nose at its tip, two upright rounded ears, calm half-lidded eyes, tiny smirk, light grey ribbed sweater, light blue jeans with rolled cuffs, red sneakers."
GIGA = "- THE MUSCULAR MAN: short quiff hair, short beard, strong jaw, bare muscular torso in grey black-and-white shades, dark jeans, black boots."
GOJO = "- THE WHITE-HAIRED CAT: brown striped tabby standing upright, spiky white-lavender hair, black blindfold over its eyes, small calm smile, striped tail."
P = {
 # ---------------- 6A: giữ không nổi ----------------
 'f2-6a/1': dict(so='6A-1', ten='Quả cầu nứt, xúc tu đâm ra (Depressed quay lưng sẵn)', dau='6/6A-1c.png', lock=[PAIN + " Seen from behind: red clouds on the back of the cloak, bandage knot at the back of his head. Exhausted, on one knee.", CAU],
  map="the tabby cat kneels at the LOWER LEFT with his back to the camera, facing the sphere, which towers at the RIGHT, far bigger than the ruined buildings at its base. The camera stays on his side of the sphere.",
  nhip=[
   (0.0, 2.0, "Depressed quỳ thở dốc quay lưng về máy, tưởng đã xong. Im lặng.", "Thấp, sau lưng, gần như đứng yên", "exactly @image_1, instantly moving: seen from behind, he breathes heavily, shoulders rising and falling, the cloak stirs in the wind, dust drifts; quiet. CAMERA: almost still, slow push in over his shoulder."),
   (2.0, 3.2, "RẮC. Một vết nứt chạy trên quả cầu. Tai nó dựng lên, đầu ngẩng phắt.", "Ngang vai, nghiêng 3/4 sau lưng", "hard cut, three-quarter view from behind his shoulder: a loud crack runs across the sphere, his ears snap up and his head jerks up. CAMERA: sudden stop."),
   (3.2, 5.0, "Cả quả cầu nứt toác, xúc tu đâm ra tua tủa khắp nơi.", "Toàn cảnh, ngước lên, rung", "hard cut, wide low angle: cracks race all over the mountain-sized sphere and black tentacles burst out of it one after another in every direction, slabs raining down on the tiny ruins. CAMERA: shaking, thrown back."),
   (5.0, 6.4, "Qua khe nứt: con mắt vàng của Friend mở ra nhìn thẳng.", "Cận vào khe nứt", "hard cut, inside the widest crack: darkness, then one huge round yellow eye opens and stares straight at us. CAMERA: creeping in."),
   (6.4, 8.0, "Depressed bật dậy, dang hai tay gồng giữ quả cầu (vẫn quay lưng về máy).", "Thấp, sau lưng nó", "hard cut, low behind him: he springs up and thrusts both arms toward the sphere, his cloak blown back, the falling slabs slow down in the air; keep him clearly in frame from behind until the last frame. CAMERA: low behind him, trembling.")],
  snd="SOUND: heavy breathing and wind; one sharp stone crack at 2s; splitting rock and wet whipping bursts from 3.2s; a low growl at 5s; a deep straining hum at 6.6s."),
 'f2-6a/2': dict(so='6A-2', ten='Một mình gồng giữ, 1/4 quả cầu vỡ, Friend gào qua lỗ vỡ', dau='6/6A-1c_cuoi.png', cuoi='6/6A-2_cuoi_c.png', lock=[PAIN + " Seen mostly from behind.", CAU + " Cracked, black tentacles pushing out.", GIANT + " Still locked inside the sphere: only its roaring face and some tentacles show through a broken quarter of it."],
  map="the tabby cat is at the LOWER LEFT with his back to the camera, pushing toward the sphere at the RIGHT; the sphere stays round; only its upper-left quarter, facing him, breaks open.",
  nhip=[
   (0.0, 1.6, "Depressed một mình dồn hết sức đẩy ép quả cầu lại.", "Thấp, sau lưng, rung", "exactly @image_1, instantly moving: alone, he pushes with all his strength, his cloak whipping, the cracks close a little. CAMERA: low behind him, trembling."),
   (1.6, 2.9, "Xúc tu đập loạn xạ, quả cầu PHÌNH ra như nhịp tim.", "Ngước lên quả cầu", "hard cut, low angle: the sphere swells like a heartbeat, the tentacles hammer it from inside, rocks pop off. CAMERA: pushed back by every beat."),
   (2.9, 4.2, "Chân nó trượt lùi, cày rãnh trên mặt đất.", "Sát đất, cận hai bàn chân", "hard cut, ground level on his feet: they slide backwards, claws ploughing grooves into the stone. CAMERA: sliding back with him."),
   (4.2, 5.6, "Cận nghiêng mặt Depressed: hét lên không thành tiếng, một vệt máu mảnh dưới mắt.", "Cận mặt nghiêng, rung", "hard cut, tilted side close-up of the tabby cat: he screams silently with effort, one thin red line runs under his ringed purple eye, bandage ends whipping. CAMERA: trembling."),
   (5.6, 8.0, "Một góc 1/4 quả cầu nổ bung, qua lỗ vỡ lộ mặt Friend há miệng GÀO THÉT, xúc tu thò ra quất loạn; phần còn lại vẫn bị bọc trong viên phong ấn. Gió hất Depressed trượt lùi.", "Lùi về sau lưng Depressed, toàn cảnh, rung", "hard cut, wide from low behind him: the upper-left quarter of the round sphere blasts away, through the jagged hole the giant's face presses out and ROARS with its huge crescent mouth torn wide open, tentacles burst out of the hole and lash the sky, the rest of the sphere stays whole and round around it; the blast of the scream shoves him back but he keeps his arms out; end close to @image_2. CAMERA: thrown back, shaking.")],
  snd="SOUND: deep straining hum; heavy heartbeat-like booms at 1.6s; scraping claws on stone at 2.9s; a strained breath at 4.2s, no words; a huge burst of rock at 5.6s and a colossal distorted animal roar until the end."),
 # (anh 19/12) 6A-3 → 6A-8: mỗi clip 1 ý, khó thì TÁCH cảnh riêng, không nhồi hết nhân vật vào 1 clip. Không thoại.
 'f2-6a/3': dict(so='6A-3', ten='Gồng tới chảy máu mắt, quay sang nhìn Ninja, gật đầu', dau='6/6A-3_dau.png', lock=[PAIN + " Straining with both arms pushed forward."],
  map="the tabby cat faces RIGHT toward the sphere off screen; the ninja cat is off screen to his right side, never shown in this clip.",
  nhip=[
   (0.0, 2.0, "Depressed gồng giữ, tay run, áo choàng quật.", "Cận nửa người, rung", "exactly @image_1, instantly moving: he strains with both arms pushed forward, paws trembling, cloak whipping, teeth clenched. CAMERA: close, trembling."),
   (2.0, 3.8, "Cận mắt: máu ứa ra từ hai mắt Rinnegan, chảy xuống má như nước mắt đỏ.", "Cực cận hai mắt, đẩy chậm", "hard cut, extreme close-up of his ringed purple eyes: blood wells up and runs down both cheeks like red tears. CAMERA: slow push in."),
   (3.8, 5.6, "Máy xoay ra cạnh: nó quay đầu nhìn sang bên phải (chỗ Ninja), mặt đầy máu.", "Xoay vòng ra ngang mặt", "hard cut, the camera swings around to his side: still pushing, he turns his head to look at someone off screen to his right, blood streaks on his face. CAMERA: arcing around him."),
   (5.6, 7.0, "Nó gật đầu một cái, chậm và chắc.", "Cận mặt nghiêng, đứng yên", "hard cut, side close-up: he gives one slow firm nod, mouth closed; keep him in frame. CAMERA: still.")],
  snd="SOUND: deep straining hum and distant pounding; heavy breathing; a wet trickle at 2s; a soft whoosh of the camera at 3.8s; silence on the nod. No spoken words."),
 'f2-6a/4': dict(so='6A-4', ten='Ninja nhìn lại, gật đầu', dau='6/6A-4_dau.png', lock=[NINJA + " Straining with both arms pushed forward, scratched."],
  map="the ninja cat faces RIGHT toward the sphere off screen; the tabby cat is off screen to his LEFT, never shown in this clip.",
  nhip=[
   (0.0, 1.6, "Ninja gồng đẩy, dải băng trán quật.", "Cận nửa người, rung", "exactly @image_1, instantly moving: he strains with both arms forward, ribbons whipping, claws scraping the ground. CAMERA: close, trembling."),
   (1.6, 2.8, "Mắt nó liếc sang trái, nhìn Depressed.", "Cận mặt", "hard cut, close-up: his stern half-closed eyes slide to his left, toward someone off screen. CAMERA: still."),
   (2.8, 4.0, "Nó gật đầu một cái rồi quay lại dồn sức.", "Cận mặt, đẩy vào", "he nods once, firmly, then turns back to the front and pushes harder. CAMERA: small push in.")],
  snd="SOUND: straining hum, heavy breathing, ribbons flapping; a short silence on the nod. No spoken words."),
 'f2-6a/5': dict(so='6A-5', ten='Chia đôi khung: cả 2 gồng, siết quả cầu, bọc thêm lớp phong ấn', dau='6/6A-5_dau.png', lock=[PAIN, NINJA, CAU, SEAL],
  map="split screen: the tabby cat in the LEFT panel, the ninja cat in the RIGHT panel, both facing the sphere; in the wide shots the sphere is in the centre.",
  nhip=[
   (0.0, 2.0, "Chia đôi khung: Depressed bên trái, Ninja bên phải, cùng gồng, cùng dồn hết sức.", "Hai ô song song, rung", "exactly @image_1, instantly moving: split screen, both cats strain at the same time, faces twisted with effort, the dividing line shakes. CAMERA: both panels trembling."),
   (2.0, 4.0, "Toàn cảnh: quả cầu bị SIẾT chặt lại, góc vỡ bị ép khép, tiếng gào của Friend nghẹt đi.", "Rộng, ngước lên", "hard cut, wide low angle: the round sphere is squeezed tighter, the broken quarter is forced shut over the giant, its roar is muffled, cracks seal. CAMERA: slow push in."),
   (4.0, 6.0, "Một lớp phong ấn mới quấn quanh: những vòng ký tự vàng rực siết chặt quả cầu.", "Rộng, vòng quanh quả cầu", "hard cut: glowing gold bands of carved symbols wrap around the sphere one after another and tighten with a flash. CAMERA: orbiting slowly around the sphere.")],
  snd="SOUND: two straining breaths in sync; grinding stone closing at 2s; a muffled roar; ringing metallic locks at 4s, one after another. No spoken words."),
 'f2-6a/6': dict(so='6A-6', ten='Quả cầu bị nâng lên lơ lửng', dau='6/6A-6_dau.png', lock=[CAU + " Wrapped in glowing gold seal bands.", PAIN + " Tiny, far below.", NINJA + " Tiny, far below."],
  map="the sealed sphere is in the centre and rises UP; the two cats stand tiny at the bottom, arms raised toward it.",
  nhip=[
   (0.0, 2.0, "Hai con nhỏ xíu dưới đất giơ tay lên, quả cầu rung rồi rời khỏi mặt đất.", "Rất rộng, đứng yên", "exactly @image_1, instantly moving: the two tiny cats raise their arms, the sealed sphere shudders and tears free from the ground, dust and rocks pour off its bottom. CAMERA: locked, shaking."),
   (2.0, 3.6, "Quả cầu lơ lửng lên giữa trời, đất dưới nó lún hõm.", "Từ dưới ngước lên", "hard cut, from the ground looking up: the mountain-sized sphere floats higher, a crater left below it, stones falling from it. CAMERA: tilting up."),
   (3.6, 5.0, "Nó treo lơ lửng, vòng phong ấn quay chậm.", "Rộng, trôi nhẹ", "hard cut, wide: the sphere hangs in the red sky, the gold seal bands slowly turning around it; the two cats tiny below. CAMERA: slow drift.")],
  snd="SOUND: deep rumble of tearing ground; rocks pouring; a low humming lift; the slow ringing hum of the seal. No spoken words."),
 'f2-6a/7': dict(so='6A-7', ten='Chia đôi khung: cả 2 ọc máu mồm, hét lên', dau='6/6A-5_dau.png', lock=[PAIN, NINJA],
  map="split screen: the tabby cat in the LEFT panel, the ninja cat in the RIGHT panel.",
  nhip=[
   (0.0, 1.8, "Chia đôi khung: cả hai ho ọc máu ra miệng, vẫn giơ tay giữ.", "Hai ô, rung", "exactly @image_1, instantly moving: split screen, both cats cough and blood spills from their mouths, arms still raised. CAMERA: both panels trembling."),
   (1.8, 3.6, "Cả hai ngửa mặt hét lên bằng tất cả sức lực.", "Hai ô, đẩy sát mặt", "both throw their heads back and scream with everything they have, mouths wide open, veins on their faces, wind blasting. CAMERA: both panels pushing in to their faces."),
   (3.6, 5.0, "Đường chia khung vỡ, loé trắng.", "Loé trắng", "the dividing line cracks and the frame bursts into white light. CAMERA: still.")],
  snd="SOUND: wet coughs; two huge wordless screams together rising, no words; a sharp white flash burst at 3.6s."),
 'f2-6a/8': dict(so='6A-8', ten='Kamui mở ra (anh 19/12 tối: lúc dựng CHỈ LẤY 2s ĐẦU rồi cắt sang 6B-1 Boxing Cat bước ra)', dau='6/6A-8_dau.png', lock=[CAU + " Floating high, wrapped in glowing gold seal bands."],
  map="the floating sealed sphere is far in the background at the upper right; the empty air in the foreground LEFT is where the spiral opens.",
  nhip=[
   (0.0, 2.0, "Không khí ở tiền cảnh bắt đầu XOẮN lại như tấm vải bị vắt.", "Rộng, đứng yên", "exactly @image_1, instantly moving: the empty air in the foreground twists like cloth wrung by a hand, dust and pebbles are pulled into it. CAMERA: locked."),
   (2.0, 4.0, "Xoắn thành lỗ xoáy, tâm là một lỗ tròn đen kịt.", "Đẩy chậm vào lỗ xoáy", "the twist becomes a spiral with a pitch-black round hole in its centre, growing big. Nobody is visible inside yet. CAMERA: slow push in.")],
  snd="SOUND: a warped sucking, twisting tone that grows; wind pulled inward; a deep hollow hum at the end. No spoken words."),
 # ---------------- 6B: Boxing Cat (anh 19/12 tối: phong ấn lại rồi xúc tu vẫn quất loạn xạ; Doge + Clapping triệt tiêu xúc tu, Boxing Cat chỉ đi + aura farm, không động tay chân;
 #                  số sức mạnh trên đầu = CODE thêm lúc dựng, tăng liên tục, thành ∞ ngay trước cú đấm; khung vẽ kiểu cảnh Chaos; vẫn Kling 4.5) ----------------
 'f2-6b/1': dict(so='6B-1', ten='Bước ra từ lỗ Kamui nhỏ ở góc xa, vừa đi vừa cởi khăn vứt đi, aura biến mọi thứ thành nét vẽ đen trắng', dau='6/6B-1a.png', look=LOOK_Q, lock=[BOX_T + " He throws the towel away at 3s; after that NO towel.", AURA, CAU3],
  map=DIR + " He appears small in the LEFT midground; the sphere floats at the upper RIGHT and lashes its tentacles everywhere. No extreme close-up of his face.",
  nhip=[
   (0.0, 1.8, "Vòng xoáy nhỏ khép lại sau lưng. Boxing Cat thong thả bước đi, xúc tu trên trời quất loạn xạ xuống đất khắp nơi.", "Sát đất sau đá lơ lửng, lia nhẹ theo", "exactly @image_1, instantly moving: the small spiral shrinks shut behind him; he walks calmly toward the RIGHT with slow heavy steps while the tentacles of the sphere lash wildly down all over the plain, smashing the ground far and near. CAMERA: ground level, slow pan with him."),
   (1.8, 3.6, "Vừa đi vừa đưa găng kéo khăn khỏi cổ, vung tay vứt ra sau, không nhìn. Khăn bay đi trong gió.", "Trung cảnh, bám ngang", "hard cut, medium side shot: still walking, he pulls the towel off his neck and flings it away without looking; it flies off in the wind. CAMERA: tracking beside him."),
   (3.6, 6.0, "AURA FARM: hào quang vàng toả thành vòng; vòng lan tới đâu mọi thứ thành NÉT VẼ MỰC ĐEN TRẮNG, đất đá bung lên lơ lửng quanh nó. Riêng nó giữ màu. (Code: số sức mạnh hiện trên đầu, bắt đầu tăng.)", "Thấp, trước mặt, lùi dần", "hard cut, low front angle: his gold aura spreads out in a widening ring; everything it passes over drains of colour into a rough black-and-white ink sketch, while rubble bursts up and hangs in the air around him. He alone keeps his colours. CAMERA: backing away slowly in front of him."),
   (6.0, 8.0, "Toàn cảnh: nó đi giữa bình nguyên, xúc tu quất loạn xạ quanh, nó không thèm nhìn.", "Rất rộng, cao, đứng yên", "hard cut, high wide shot: he walks across the ruined plain, a tiny calm figure, while giant tentacles crash down left and right around him; he never looks up. CAMERA: locked.")],
  snd="SOUND: a distant twisting tone closing; heavy booming footsteps; tentacles whipping and slamming the ground far away; a cloth whip at 2.4s; a rising aura hum and an ink-brush sweep at 3.6s; low rumbles of lifting stones; distant crashes at 6s."),
 'f2-6b/2': dict(so='6B-2', ten='Doge chặn đường: đấm nát xúc tu sắp quật trúng Boxing Cat', dau='6/6B-2a.png', look=LOOK_Q, lock=[DOGE + " Both arms covered in glossy black armour from the shoulders to the fists.", BOX + " Small in the background, he just keeps walking, never looks.", CAU3],
  map="the buff dog leaps in from the RIGHT foreground; the tentacle comes down from the upper LEFT; the boxer cat walks LEFT to RIGHT in the background.",
  nhip=[
   (0.0, 1.0, "Doge giữa không trung, tung nắm đấm đen vào xúc tu.", "Thấp, nghiêng, sát nắm đấm", "exactly @image_1, instantly moving: the buff dog's black fist smashes into the giant tentacle in mid-air. CAMERA: low tilted, rushing with the fist."),
   (1.0, 2.2, "TRÚNG: khựng 2 khung, impact đen đỏ viền trắng, xúc tu nổ tung thành mảnh đen.", "Đứng hình rồi rung", "hard cut: on contact everything freezes for two frames, an impact frame of black and red silhouettes with white outlines, then the tentacle bursts apart into black chunks and spray. CAMERA: frozen, then a violent jolt."),
   (2.2, 3.6, "Doge đáp đất, xoay người đấm tiếp xúc tu thứ hai từ bên trái lao tới.", "Bám theo, rung", "hard cut, medium shot: the dog lands, spins and punches a second tentacle coming from the left, it snaps and flies away. CAMERA: whip pan, shake."),
   (3.6, 5.0, "Phía sau, Boxing Cat vẫn bước đều qua đám mảnh vụn đang rơi, không chớp mắt.", "Trung cảnh thấp, lia ngang", "hard cut, low medium shot: behind the dog the boxer cat keeps walking toward the RIGHT through the falling black chunks, calm, not a glance. CAMERA: slow pan.")],
  snd="SOUND: a wind rush; a massive punch impact at 1s with a wet snapping burst; a landing thud and a second heavy punch at 2.6s; falling debris and calm booming footsteps at the end."),
 'f2-6b/3': dict(so='6B-3', ten='Clapping vỗ tay đổi chỗ: 2 xúc tu đâm sầm vào nhau', dau='6/6B-3b.png', look=LOOK_Q, lock=[CLAP, BOX + " Small in the far background, still walking calmly."],
  map="the black cat stands in the LEFT foreground facing RIGHT; two tentacles dive from the sky from two sides; the boxer cat walks far in the background.",
  nhip=[
   (0.0, 1.2, "Clapping đứng nhìn, hai bàn tay dang rộng. Hai xúc tu lao xuống từ hai phía về phía Boxing Cat.", "Thấp, ngang hông Clapping", "exactly @image_1, instantly moving: the black cat watches calmly, open paws spread; in the distance two giant tentacles dive at the small boxer cat from two sides. CAMERA: low, slow push in."),
   (1.2, 2.0, "CLAP! Vỗ tay.", "Cận hai bàn tay", "hard cut, extreme close-up: his two open paws slap together: CLAP, a thin white flash ring. CAMERA: still."),
   (2.0, 3.6, "Hai xúc tu đột ngột đổi chỗ cho nhau giữa không trung, đâm sầm vào nhau, quấn rối, nổ tung.", "Rộng, ngước lên", "hard cut, wide low angle: the two tentacles suddenly swap places in a blink and crash head-on into each other, tangling and bursting apart in a shower of black chunks above the boxer cat. CAMERA: shake."),
   (3.6, 5.0, "Boxing Cat đi qua dưới cơn mưa mảnh vụn. Clapping nhếch mép.", "Qua vai Clapping nhìn ra xa", "hard cut, over the black cat's shoulder: far away the boxer cat walks on under the falling chunks; the black cat gives a small smug smile. CAMERA: still.")],
  snd="SOUND: two rushing whooshes; one crisp CLAP at 1.4s; a soft teleport pop; a heavy fleshy collision and burst at 2.2s; falling debris; calm footsteps."),
 'f2-6b/4': dict(so='6B-4', ten='Aura farm đi thẳng vào máy, không động tay chân → xúc tu đạp xuống → 2 bàn tay Clapping vỗ', dau='6/6B-4b.png', cuoi='6/6B-1_cuoi.png', look=LOOK_Q, lock=[BOX, AURA, CAU3, "- THE BLACK PAWS (last shot only): two open purple-black cat paws, exactly as in @image_2."],
  map=DIR + " He walks toward the camera and to the RIGHT; the sphere is behind him in the sky.",
  nhip=[
   (0.0, 2.0, "Boxing Cat đi thẳng vào máy, hai găng buông thõng, hào quang bốc như lửa, đất vỡ dưới chân, đá lơ lửng xoay quanh. (Code: số sức mạnh tăng vọt.)", "Thấp, trước mặt, lùi dần", "exactly @image_1, instantly moving: he walks straight at the camera, gloves hanging loose, the gold aura flaring like a flame, the ground cracking under each step, floating rocks orbiting him. CAMERA: low in front of him, backing away."),
   (2.0, 3.6, "Xúc tu quất trúng hào quang: tan thành bụi mực. Nó không nhìn.", "Trung cảnh ngang", "hard cut, medium side shot: a tentacle lashes into his aura and turns to ink dust a hand's width from him; he does not look. CAMERA: still, small jolt."),
   (3.6, 5.2, "Bước nhanh dần, rồi lao thành một vệt vàng thẳng tới quả cầu.", "Rất rộng", "hard cut, extreme wide shot: his steps quicken and he becomes a gold streak cutting a straight line LEFT to RIGHT toward the sealed sphere, dust rising along it. CAMERA: locked."),
   (5.2, 7.0, "Tới dưới quả cầu: xúc tu to như toà tháp đạp thẳng xuống người nó, bóng đen phủ kín.", "Từ đất nhìn thẳng lên", "hard cut, from the ground looking up: the sphere fills the sky, a tentacle as thick as a tower stomps straight down on him, its shadow swallows the frame. CAMERA: still."),
   (7.0, 8.0, "CLAP! 2 bàn tay Clapping vỗ vào nhau (ảnh cuối).", "Cực cận hai bàn tay", "hard cut, extreme close-up: the two black paws clap, ending exactly on @image_2. CAMERA: still.")],
  snd="SOUND: heavy booming footsteps and a deep aura hum rising; a soft hissing crumble at 2.4s; a tearing whoosh at 3.6s; a falling roar at 5.2s; one huge crisp CLAP at 7.2s."),
 # ---------------- 6C: cú đấm kiểu gif anh gửi (chớp sao 4 cánh, vạch cầu vồng, gió áp suất bung như hoa) ----------------
 'f2-6c/1': dict(so='6C-1', ten='Đổi chỗ xuống dưới đáy quả cầu, tích lực (code: số → ∞)', dau='6/6C-1a.png', look=LOOK_Q, lock=[BOX, CAU3 + " It fills the whole top of the frame above him."],
  map="the boxer cat is at the bottom RIGHT; the sealed sphere is a ceiling over the whole frame.",
  nhip=[
   (0.0, 1.6, "Vừa đổi chỗ xong, nó đã ở ngay dưới đáy quả cầu, hạ người, kéo nắm đấm ra sau.", "Sát đất, ngước lên, đẩy vào", "exactly @image_1, instantly moving: he has just appeared right under the sphere; he sinks lower and draws his right fist further back, dust sliding away from his feet. CAMERA: worm's-eye, slow push in."),
   (1.6, 3.2, "Khắp chiến trường, đốm sáng vàng bay lên từ những người đã ngã, dồn về nắm đấm.", "Toàn cảnh rất rộng, trên cao", "hard cut, high wide shot: from the small fallen figures all over the battlefield, hundreds of golden lights rise and stream like a river toward the point under the sphere. CAMERA: gliding."),
   (3.2, 4.8, "Ánh sáng quấn quanh cánh tay, chui vào găng; găng sáng rực, gió xoáy thành lốc, đất lún thành vòng.", "Cận cánh tay tới nắm đấm", "hard cut, close travelling along his arm: threads of light wrap it and pour into the red glove until it glows white-gold; wind spirals into a vortex, the ground caves in a ring. CAMERA: gliding from shoulder to fist."),
   (4.8, 6.0, "Mọi thứ đứng im, tiếng tắt. (Code: số sức mạnh nhảy thành ∞.)", "Trung cảnh thấp, đứng yên", "hard cut, low medium shot: he is fully coiled, calm face lit gold, looking straight up; everything goes still, dust hangs in the air. CAMERA: dead still.")],
  snd="SOUND: groaning rock above; soft rising chimes of wind and glass at 1.6s; a growing power hum at 3.2s; total silence from 4.8s."),
 'f2-6c/2': dict(so='6C-2', ten='CÚ ĐẤM (VFX như gif anh gửi): chớp sao 4 cánh, vạch cầu vồng, gió áp suất bung như hoa → quả cầu văng ra vũ trụ', dau='6/6C-2a.png', look=LOOK_Q, lock=[BOX, CAU3],
  map="the boxer cat punches straight UP at the sphere above him; the camera is in front of and below the fist.",
  nhip=[
   (0.0, 0.8, "Nắm đấm thúc thẳng vào máy, tay chụm nhỏ dần về xa.", "Trước mặt, dưới thấp", "exactly @image_1, instantly moving: the glove drives straight at the lens with extreme foreshortening, the arm narrowing behind it. CAMERA: still."),
   (0.8, 1.6, "Từ khớp tay bung chớp sáng xanh trắng hình sao 4 cánh, vệt loé ngang, nền tối với vạch tốc độ cầu vồng.", "Đứng hình", "hard cut: from the knuckles a blinding blue-white four-point star flare bursts with a long horizontal lens streak, on a dark background full of radial speed lines tinted teal, green and violet. CAMERA: frozen."),
   (1.6, 3.0, "Sau nắm đấm, luồng gió áp suất trắng viền xanh nhạt nổ bung như bông hoa khổng lồ. Mặt chìm trong bóng, nhe răng gồng.", "Cận người, rung", "hard cut, close on him: behind the fist a colossal white wind-pressure blast with pale blue shading explodes outward like a giant flower, his face deep in black shadow, teeth bared with effort, radial rainbow speed lines. CAMERA: violent shake."),
   (3.0, 4.4, "Chạm đáy quả cầu: khựng, đá lõm vào, băng phong ấn rung, nứt chạy khắp.", "Thấp, nghiêng", "hard cut, low tilted: the blast hits the underside of the sphere, a split-second freeze, the stone dents in like a crater, cracks race between the glowing gold bands. CAMERA: frozen, then jolt."),
   (4.4, 6.0, "Từ rất xa: cả quả cầu to bằng núi bị hất bay thẳng lên, cột gió + sáng bên dưới, vòng bụi lao về phía máy, mây bị thổi tung thành lỗ tròn.", "Rất rộng, rung khi bụi tới", "hard cut, extreme wide shot from far away: the whole mountain-sized sealed sphere is blasted straight up on a pillar of wind and light, a ring of dust races across the plain toward the camera, the clouds above blow open in a perfect circle. CAMERA: locked, then shaking."),
   (6.0, 8.0, "Ngoài vũ trụ: quả cầu vọt ra khỏi lỗ mây, bay xa khỏi hành tinh.", "Ngoài vũ trụ, đứng yên", "hard cut to OUTER SPACE, black with sharp stars: from the curved edge of the planet the sealed sphere shoots out of the round hole in the clouds and flies away. CAMERA: locked, silent.")],
  snd="SOUND: a sharp rising whoosh; a high crystalline flash ring at 0.8s; a gigantic wind-pressure explosion at 1.6s; a deep earth-shaking impact at 3s; a sonic boom and rolling thunder at 4.4s; muffled near silence in space."),
 'f2-6c/3': dict(so='6C-3', ten='Ninja bắn cột sáng phong ấn', dau='6/6C-3c.png', look=LOOK_Q, lock=[NINJA],
  map="the ninja cat is in the middle of the carved seal on the ground; the round hole in the clouds is straight above him.",
  nhip=[
   (0.0, 1.2, "Ninja đang kết ấn, đập một bàn tay xuống giữa đồ trận.", "Sát đất, lao theo bàn tay", "exactly @image_1, instantly moving: he breaks the hand sign and slams one paw down onto the centre of the seal, ribbons whipping. CAMERA: rushing down with the paw."),
   (1.2, 2.6, "Cả đồ trận bừng sáng vàng tới tận chân trời. Ninja ngửa mặt gồng.", "Cận mặt rồi vọt lên cao", "hard cut: the whole enormous seal lights up gold from his paw out to the horizon; he throws his head back with all his strength. CAMERA: from his face rocketing straight up."),
   (2.6, 4.0, "Một cột sáng khổng lồ phóng từ mặt đất qua lỗ mây lên thẳng vũ trụ.", "Rất xa, đứng yên", "hard cut, extreme wide shot: one colossal pillar of golden light shoots from the seal through the round hole in the clouds up into space. CAMERA: locked, shaking.")],
  snd="SOUND: one heavy slam at 0.8s; a deep hum igniting and spreading; a wordless strain drowned in the light; a tremendous rising beam blast at 2.6s."),
 'f2-6c/4': dict(so='6C-4', ten='Friend gào thét, bị nuốt mất', dau='6/6C-3e.png', look=LOOK_Q, lock=[GIANT, "- THE STONE SPHERE: broken open, the lower half of the giant is still locked inside; glowing gold seal bands with carved symbols still wrap the cracked shell.", "- THE PLANET: dark land under swirling red clouds, with one round hole in the clouds."],
  map="OUTER SPACE. The giant in the broken sphere is at the CENTRE-RIGHT, the planet at the LOWER LEFT; the light comes from the planet, from the lower left.",
  nhip=[
   (0.0, 1.6, "Ngoài vũ trụ: Friend thoát ra nửa người, gào lên, vươn xúc tu bơi ngược về hành tinh.", "Rất rộng, trôi chậm", "exactly @image_1, instantly moving: the giant tears at the rock and the gold bands around its waist, roars, its tentacles claw through space back toward the planet. CAMERA: slow drift."),
   (1.6, 2.8, "Cận mặt: nụ cười lại toác ra, tưởng sắp quay về được.", "Cận mặt Friend", "hard cut, close-up: the wide grin comes back, the two eyes lock on the planet, which is reflected in them. CAMERA: creeping in."),
   (2.8, 4.4, "Cột sáng vàng từ hành tinh bắn tới, trùm cả quả cầu, vòng phong ấn khoá lần lượt cổ, tay, xúc tu.", "Lao theo tia sáng", "hard cut, flying with the light: a colossal golden beam shoots out of the hole in the clouds and swallows the sphere and the giant, glowing gold seal rings close around its neck, arms and tentacles one after another. CAMERA: racing along the beam."),
   (4.4, 6.2, "Sau lưng nó mở ra vòng xoáy đen viền vàng. Bị kéo vào, gào thét, bám lấy mép.", "Cận, rung, bị hút theo", "hard cut: behind it a gigantic black whirlpool ringed with gold opens in space; the giant is dragged in backwards, thrashing, tentacles gripping the rim. CAMERA: shaking, sucked toward it."),
   (6.2, 7.2, "Xúc tu cuối tuột ra. Vòng xoáy khép lại.", "Đứng yên", "hard cut: the last tentacle slips off the rim, the whirlpool snaps shut to a single point of light. CAMERA: still."),
   (7.2, 8.0, "Chỉ còn vũ trụ trống không, im lặng.", "Rất rộng, đứng yên", "wide shot: empty black space, quiet stars, the planet turning slowly, a few small stones drifting. CAMERA: locked.")],
  snd="SOUND: muffled space: a distorted furious roar as if under water; a low laugh-like growl at 1.6s, no words; a tremendous beam at 2.8s; locking rings like giant bells without melody; a howling vacuum at 4.4s cut off dead at 7s; then complete silence."),
 # ---------------- 6D: Luân Hồi Thiên Sinh ----------------
 'f2-6d/1': dict(so='6D-1', ten='Ánh mắt "xong chưa?", còn một việc cuối (không thoại)', dau='6/6D-1c.png', look=BM, lock=[PAIN + " Cloak torn.", NINJA + " Worn out, sitting."],
  map="the tabby cat stands at the RIGHT, the ninja cat sits at the LEFT.",
  nhip=[
   (0.0, 2.4, "Trời hửng sáng. Ninja ngồi dựa đá thở dốc, Depressed đứng nhìn trời rồi liếc sang Ninja (ánh mắt hỏi: xong chưa?).", "Ngang tầm mắt, gần như đứng yên", "exactly @image_1, gently moving: both breathe slowly, the red clouds are gone, dust glitters in the first light, the cloak and ribbons stir; the tabby cat glances down at the ninja cat with a silent questioning look. CAMERA: almost still."),
   (2.4, 4.2, "Ninja chậm rãi lắc đầu: không thắng được nó, chỉ đẩy nó đi thôi.", "Cận mặt Ninja", "hard cut, close-up of the ninja cat: he looks up from under his headband and slowly shakes his head once, mouth closed. CAMERA: still."),
   (4.2, 6.0, "Depressed nhìn những người nằm la liệt, rồi gật đầu.", "Cận mặt Depressed, lia theo mắt nó", "hard cut, close-up of the tabby cat: his ringed eyes move slowly over the battlefield, he closes them, opens them again and nods, calm. His mouth stays closed. CAMERA: very slow push in."),
   (6.0, 8.0, "Nó bước tới mép đá, nhún chân, nhảy vút lên trời.", "Sau lưng nó, hất ngước lên", "hard cut, from behind: he walks to the edge, the first light on his cloak, bends his knees and leaps up into the sky; the camera rises with him and keeps him in the frame, floating high above the ruins at the end. CAMERA: rising with him.")],
  snd="SOUND: soft morning wind, tired breathing, a few pebbles; cloth rustling; a gentle but powerful leap at 7s."),
 'f2-6d/2': dict(so='6D-2', ten='Hiến đôi mắt, Luân Hồi Thiên Sinh (khung đầu cận mặt vẽ riêng, nối từ dáng bé xíu bị trôi mặt)', dau='6/6D-2b.png', look=BM, lock=[PAIN],
  map="the tabby cat floats at the LEFT of centre, the ruined world is far below.",
  nhip=[
   (0.0, 1.6, "Depressed lơ lửng trên cao, từ từ dang hai tay.", "Ngước lên, vòng chậm quanh nó", "exactly @image_1, gently moving: he floats weightless, his arms open slowly, cloak and bandage ends spread in the wind. CAMERA: slow arc around him."),
   (1.6, 3.4, "Cận mắt: hai vòng Rinnegan sáng lên, tách khỏi mắt thành hai đốm sáng tím. Nó nhắm mắt lại.", "Cực cận đôi mắt", "hard cut, extreme close-up: the ripple rings in both his eyes glow brighter and softly float out of them as two small lavender lights, peaceful and bloodless; then his eyelids close. CAMERA: still."),
   (3.4, 5.0, "Hai đốm sáng xoay quanh nhau trên hai bàn tay, nhập làm một.", "Cận hai bàn tay", "hard cut, close on his two open paws: the two lights circle each other faster and faster between them and melt into one bright teal-green seed of light. CAMERA: slow push in."),
   (5.0, 7.2, "Ánh sáng xanh bung ra, lan khắp cả thế giới thành một vòng sóng khổng lồ.", "Lùi vọt ra thật xa", "hard cut, extreme wide shot: the seed opens and an immense gentle wave of teal-green light spreads from him in a ring over the whole ruined world to the curved horizon, vast and beautiful. CAMERA: rapid pull back, then floating."),
   (7.2, 9.0, "Đốm xanh rơi như tuyết xuống những người đang nằm.", "Sát đất, nhìn lên đốm sáng rơi", "hard cut, ground level on the battlefield: countless small teal-green lights fall like slow snow onto the rubble and onto small still paws lying there; one of the paws twitches. CAMERA: still, low.")],
  snd="SOUND: high quiet wind; two soft glass-like tones at 1.8s; a gentle swirling shimmer; at 5s a deep warm wave rolling outward without melody; then soft tiny tinkles like snow of light."),
 'f2-6d/3': dict(so='6D-3', ten='Tro bay ngược, Gigachad sống lại', dau='6/6D-3.png', look=BM, lock=[GIGA + " Half of him is missing at first and grows back from ash, no wound."],
  map="the muscular man stands at the centre-left, the ash cloud of his missing half is on the RIGHT.",
  nhip=[
   (0.0, 1.8, "Tro đang đứng yên giữa không trung bỗng bay NGƯỢC về phía anh.", "Thấp, vòng chậm", "exactly @image_1, gently moving: teal-green lights drift into the still ash cloud and every flake starts to fly BACKWARD toward his body, ash rises from the road too. CAMERA: low slow arc."),
   (1.8, 3.4, "Cánh tay liền lại từ vai tới từng ngón.", "Cận, chạy dọc cánh tay", "hard cut, close-up: the missing arm knits together from flakes, shoulder, elbow, hand, the fingers open and close. CAMERA: gliding along the arm."),
   (3.4, 5.0, "Nửa khuôn mặt khép kín lại. Mở mắt.", "Cận mặt", "hard cut, close-up: the last flakes close the other half of his face, a breath, then both his eyes open. Same strong face, same beard. CAMERA: still."),
   (5.0, 6.6, "Anh nhìn bàn tay mình, rồi nở đúng nụ cười cũ.", "Nửa người", "hard cut, waist-up: he looks at his own hand, then lifts his head with the same small confident smile as before. CAMERA: slow push in."),
   (6.6, 8.0, "Sau lưng anh, khắp chiến trường, từng bóng nhỏ lần lượt ngồi dậy.", "Rất rộng, lùi lên cao", "hard cut, high wide shot: all over the ruined battlefield small distant silhouettes of cats and dogs sit up one after another in the falling teal-green lights and the first gold sunlight. CAMERA: rising slowly.")],
  snd="SOUND: reversed soft ash rustle like sand flowing backward; gentle shimmer; one deep first breath at 3.6s; warm morning wind, distant surprised little sounds of animals at 6.8s."),
 # ---------------- 6E: kết ----------------
 'f2-6e/1': dict(so='6E-1', ten='Gojo kéo Chill dậy', dau='6/6E-1.png', look=BM, lock=[CHILL + " Dusty, sweater torn.", GOJO],
  map="the tan dog sits in the rubble at the LEFT, the white-haired cat bends down to him from the RIGHT foreground.",
  nhip=[
   (0.0, 1.8, "Chill nằm trong đống đá, đốm xanh rơi lên người, vết thương liền lại. Mở mắt.", "Qua vai Gojo, đẩy vào chậm", "exactly @image_1, gently moving: a few teal-green lights land on the tan dog's torn sweater, he breathes in and slowly opens his half-lidded eyes. CAMERA: slow push in."),
   (1.8, 3.2, "Gojo chìa tay ra, cười nhẹ.", "Từ chỗ Chill ngước lên", "hard cut, low angle from the dog's place: the white-haired cat stands against the dawn sky, offers one paw, small calm smile under the blindfold. CAMERA: still."),
   (3.2, 4.4, "Hai bàn tay nắm lấy nhau.", "Cận hai bàn tay", "hard cut, close-up: the dog's hand takes the cat's paw firmly. CAMERA: small push in."),
   (4.4, 6.2, "Kéo một cái, Chill đứng dậy, phủi bụi, đút tay túi quần như chưa có gì.", "Trung, đứng yên", "hard cut, medium side view: the cat pulls him up, slabs slide off, the dog stands, dusts his sweater and puts both hands back into his pockets with his tiny smirk. CAMERA: still."),
   (6.2, 8.0, "Cả hai cùng ngước nhìn lên trời.", "Thấp, ngước theo", "same shot: the cat points up with his chin, both lift their heads and look at the sky, warm light on their faces. CAMERA: slow tilt up with their eyes.")],
  snd="SOUND: soft tinkles of light, morning wind; stones sliding; a firm handshake clap at 3.4s; cloth being dusted off; quiet."),
 'f2-6e/2': dict(so='6E-2', ten='Mọi người nhìn lên trời', dau='6/6E-2.png', look=BM, lock=[CHILL + " Seen from behind.", GIGA + " Seen from behind."],
  map="both stand with their backs to us, the tan dog at the LEFT, the muscular man at the RIGHT; the bright spot is high in the sky.",
  nhip=[
   (0.0, 2.2, "Chill đứng nhìn trời. Gigachad đứng ngay bên cạnh, còn sống.", "Sau lưng, đứng yên", "exactly @image_1, gently moving: wind in the sweater and the ash-free hair, small teal-green lights drift upward past them. CAMERA: almost still."),
   (2.2, 4.0, "Gigachad đặt tay lên vai Chill. Chill quay sang nhìn, nhếch mép.", "Cận vai hai đứa, từ phía sau", "hard cut, closer from behind: the muscular man puts one big hand on the dog's shoulder; the dog turns his long muzzle to him, his tiny smirk grows. CAMERA: slow push in."),
   (4.0, 6.0, "Cả hai lại ngước lên đốm sáng trên cao.", "Máy bay lên theo hướng nhìn", "same direction: both look up again and the camera rises over their heads toward the bright spot high in the dawn sky. CAMERA: rising smoothly into the sky.")],
  snd="SOUND: warm morning wind, a hand landing on a shoulder at 2.6s, soft distant shimmer."),
 'f2-6e/3': dict(so='6E-3', ten='Nụ cười cuối của Depressed', dau='6/6E-3b.png', look=BM, lock=[PAIN + " Eyes always closed, a small warm smile. He dissolves into light, no wound."],
  map="the tabby cat floats at the LEFT of centre, the flakes of light drift away to the RIGHT and up.",
  nhip=[
   (0.0, 2.4, "Depressed lơ lửng giữa trời, mắt nhắm, mỉm cười. Người nó bắt đầu tan thành đốm sáng.", "Cận mặt, trôi rất chậm", "exactly @image_1, gently moving: he floats, the wind plays with the loose bandage, small flakes of teal-green light peel off his shoulder and ear and drift away. CAMERA: very slow drift."),
   (2.4, 4.6, "Một giọt nước mắt rơi, nụ cười rộng dần.", "Cực cận", "hard cut, extreme close-up: one tear rolls down from his closed eye and turns into light, his smile slowly becomes wide and truly happy. CAMERA: still."),
   (4.6, 7.0, "Chỉ còn NỬA KHUÔN MẶT, vẫn cười thật tươi.", "Cận mặt, đứng yên", "hard cut, same framing as the start: the dissolving has reached the middle of his face, only the left half is left, bright and smiling, the other half is a stream of soft lights. CAMERA: still."),
   (7.0, 10.0, "Tan hết. Đốm sáng bay lên, hoà vào bầu trời sáng.", "Ngước theo đốm sáng, lên trời", "he lets go: the last flakes rise and scatter into the morning sky, one red cloud pattern from his cloak flutters up and fades, then only the clear golden sky remains. CAMERA: tilts up with the lights and stays on the empty sky.")],
  snd="SOUND: very quiet high wind; soft glass-like shimmer growing thinner; one tiny drop at 2.8s; at 7s a gentle rising breath of wind; then only soft morning air."),
 'f2-6e/giay': dict(so='6E (kịch)', ten='Màn khép: THE END', giay='6/6e-giay.mp4', nhip=[
   (0.0, 1.4, "Sân khấu giấy trống không. Mặt trời giấy mọc lên sau dãy nhà đổ, đốm giấy xanh bay lên.", "Đứng yên, cả sân khấu"),
   (1.4, 2.5, "Màn khép lại.", "Đứng yên"),
   (2.5, 3.5, "Tấm biển THE END thả dây xuống, đung đưa.", "Đứng yên"),
   (3.5, 5.5, "Biển dừng hẳn, giữ tới hết phim.", "Đứng yên")]),
}
if __name__ == '__main__': k4.P = P; k4.chay()
