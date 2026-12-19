# Cảnh 6A → 6E, hồi kết (anh 19/12: "làm xong chủ động build luôn kịch bản các thứ cho phần 6"). Bám NGUYÊN VĂN kịch bản anh viết 14/12 + 16/12 (prompts/kich-ban/fin2-ket.md, cảnh 6).
# Luật như phần 5: khung đầu = ĐỀ MỞ (trước khi ra đòn, sạch hiệu ứng), KHÔNG ảnh cuối, hiệu ứng để Kling tự vẽ, 1 khung tối đa 2 nhân vật, nhân vật mới hiện ra → clip mới.
# (anh 19/12) 1 nhân vật xuyên suốt = NỐI: 6B-1→6B-2, 6B-3→6C-1, 6D-1→6D-2 chạy TUẦN TỰ, clip sau `kling.js --noi-tu 6/<trước>.mp4` (khung `dau` của nó chỉ để tham khảo). Còn lại vẽ khung mới (đổi nhân vật / bối cảnh).
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_6.py [--thu] [--anh 6A-1,…|het] [--clip …]
# Tạo clip (CHỈ khi anh gật): node tools/x/kling.js --start out/fin2-1fg/<dau> --prompt-file out/fin2-1fg/6/<số>.en.txt --dur <giây> --out out/fin2-1fg/6/<số>.mp4 --go
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kehoach_4 as k4, kehoach_5 as k5                                  # k5 đặt sẵn LOOK không mặt trời thừa
from kehoach_5 import CLAP, NINJA, DOGE, PAIN
k4.D = D = os.path.join(k4.O, '6'); os.makedirs(D, exist_ok=True)
k4.EXC = k5.k4.EXC
_l = "LIGHT: blood-red sky with dark torn clouds, purple-black ruined concrete, low yellow side light coming from off screen, no sun in the sky, thin yellow rim light."
assert _l in k4.LOOK
BM = k4.LOOK.replace(_l, "LIGHT: the storm is over, calm early dawn, deep violet sky melting into warm gold near the horizon, purple-grey ruins, soft golden rim light, no red sky.").replace("High speed, no standing still.", "Slow, tender, calm movement, cloth and dust drifting.")
assert BM.count("calm early dawn") == 1 and "Slow, tender" in BM
GIANT = ("- THE GIANT: shaggy spiky pure black fur with jagged white outline strokes, two pointed ears, one round YELLOW eye on its left side and one round PINK eye, tiny pupils, one enormous thin crescent grin full of small white teeth, smooth black tentacles. Colossal as a mountain.")
CAU = "- THE SPHERE: a colossal rough stone sphere as tall as a mountain, the giant is locked inside it."
BOX = "- THE BOXER CAT (copy @image_1 exactly): SMALL compact orange-cream tabby cat standing on his hind legs, big round head about one third of his height, short chunky body, soft round belly, short stubby legs, short arms (never tall or long-bodied), big dark round eyes with a blank calm stare, small pink nose, white muzzle, pure white chest and belly, soft orange stripes on the arms, white feet. A pair of glossy red boxing gloves with short white cuffs on both front paws, a little oversized. No other clothes. Two arms, two gloves, two legs."
CHILL = "- THE TAN DOG: tall cartoon dog-man, long blunt muzzle with one big solid black nose at its tip, two upright rounded ears, calm half-lidded eyes, tiny smirk, light grey ribbed sweater, light blue jeans with rolled cuffs, red sneakers."
GIGA = "- THE MUSCULAR MAN: short quiff hair, short beard, strong jaw, bare muscular torso in grey black-and-white shades, dark jeans, black boots."
GOJO = "- THE WHITE-HAIRED CAT: brown striped tabby standing upright, spiky white-lavender hair, black blindfold over its eyes, small calm smile, striped tail."
P = {
 # ---------------- 6A: giữ không nổi ----------------
 'f2-6a/1': dict(so='6A-1', ten='Quả cầu nứt, xúc tu đâm ra', dau='6/6A-1.png', lock=[PAIN + " Exhausted, on one knee.", CAU],
  map="the calico cat kneels at the LEFT foreground, the sphere towers behind him at the RIGHT.",
  nhip=[
   (0.0, 2.0, "Depressed quỳ thở dốc, tưởng đã xong. Im lặng.", "Thấp, gần, gần như đứng yên", "exactly @image_1, instantly moving: he breathes heavily, shoulders rising and falling, the cloak stirs in the wind, dust drifts; quiet. CAMERA: almost still, slow push in."),
   (2.0, 3.2, "RẮC. Một vết nứt chạy trên quả cầu sau lưng. Mắt nó mở to.", "Cận mắt Depressed", "hard cut, close-up: a loud crack behind him, his ringed eyes snap wide open, a thin red line runs from the corner of his mouth. CAMERA: sudden stop."),
   (3.2, 5.0, "Cả quả cầu nứt toác, xúc tu đâm ra tua tủa khắp nơi.", "Toàn cảnh, ngước lên, rung", "hard cut, wide low angle: cracks race all over the colossal sphere and black tentacles burst out of it one after another in every direction, slabs raining down. CAMERA: shaking, thrown back."),
   (5.0, 6.4, "Qua khe nứt: con mắt vàng của Friend mở ra nhìn thẳng.", "Cận vào khe nứt", "hard cut, inside the widest crack: darkness, then one huge round yellow eye opens and stares straight at us. CAMERA: creeping in."),
   (6.4, 8.0, "Depressed bật dậy, quay lại, dang hai tay gồng giữ quả cầu.", "Chạy vòng ra sau lưng nó", "hard cut, from behind him: he springs up, spins around and thrusts both arms toward the sphere, his cloak blown back, the falling slabs slow down in the air. CAMERA: swings around behind him.")],
  snd="SOUND: heavy breathing and wind; one sharp stone crack at 2s; splitting rock and wet whipping bursts from 3.2s; a low growl at 5s; a deep straining hum at 6.6s."),
 'f2-6a/2': dict(so='6A-2', ten='Gồng giữ, chân trượt lùi', dau='6/6A-2c.png', lock=[PAIN, NINJA, CAU + " Cracked, black tentacles pushing out."],
  map="the calico cat and the ninja cat are at the LEFT, side by side, pushing toward the sphere at the RIGHT.",
  nhip=[
   (0.0, 1.6, "Depressed và Ninja đứng cạnh nhau, dồn hết sức đẩy ép quả cầu lại.", "Thấp, sau lưng, rung", "exactly @image_1, instantly moving: both push with all their strength, the carved seal on the ground lights up, the cracks close a little. CAMERA: low behind them, trembling."),
   (1.6, 2.9, "Xúc tu đập loạn xạ, quả cầu PHÌNH ra.", "Ngước lên quả cầu", "hard cut, low angle: the sphere swells like a heartbeat, the tentacles hammer it from outside, rocks pop off. CAMERA: pushed back by every beat."),
   (2.9, 4.2, "Chân cả hai trượt lùi, cày rãnh trên mặt đất.", "Sát đất, cận bốn bàn chân", "hard cut, ground level on their feet: they slide backwards, claws ploughing grooves into the stone. CAMERA: sliding back with them."),
   (4.2, 5.4, "Cận mặt Ninja: nghiến răng, một vệt máu mảnh chảy từ khoé mắt.", "Cận mặt, nghiêng", "hard cut, tilted close-up of the ninja cat: teeth clenched, one thin red line runs down from his eye, ribbons whipping. CAMERA: trembling."),
   (5.4, 6.6, "Cận mặt Depressed: hét lên, cũng chảy một vệt máu.", "Cận mặt, nghiêng ngược lại", "hard cut, opposite tilt, close-up of the calico cat: he screams silently with effort, one thin red line under his ringed eye. CAMERA: trembling."),
   (6.6, 8.0, "Một mảng lớn của quả cầu nổ bung, nửa cái cười của Friend lộ ra. Cả hai bị hất lùi.", "Toàn cảnh, giật lùi", "hard cut, wide shot: a whole side of the sphere blows open, half of the giant's white grin shows in the dark hole, both cats are thrown back but stay on their feet. CAMERA: thrown back.")],
  snd="SOUND: deep electric hum, straining; heavy heartbeat-like booms at 1.6s; scraping claws on stone at 2.9s; rising pressure tone; a huge burst of rock at 6.6s and a distorted laugh-like growl, no words."),
 'f2-6a/3': dict(so='6A-3', ten='"Còn cách nào không?" "Còn anh ấy."', dau='6/6A-3b.png', lock=[PAIN + " Straining, holding the sphere back.", DOGE + " Tired, scratched, no armour."],
  map="the calico cat stands at the LEFT pushing toward the sphere off screen RIGHT; the buff dog sits lower at the centre-right. The empty air beside the dog is where something will open.",
  nhip=[
   (0.0, 1.8, "Depressed gồng giữ, quay đầu sang Doge hỏi: \"Còn cách nào không?\" (anh lồng thoại)", "Cận Depressed, rung", "exactly @image_1, instantly moving: the calico cat strains with both arms out, his paws tremble, he turns his head to the buff dog and asks something in a short tense breath. CAMERA: close on him, trembling."),
   (1.8, 3.4, "Doge ngẩng lên, nhếch mép: \"Còn anh ấy.\" (anh lồng thoại)", "Cận mặt Doge", "hard cut, close-up of the buff dog: he slowly lifts his head, looks at the calico cat and the corner of his mouth lifts into a small confident smirk; a short calm answer. CAMERA: slow push in."),
   (3.4, 4.8, "Hai bên nhìn nhau, cùng gật đầu.", "Hai con trong khung, máy đứng", "hard cut, two-shot: the two look straight at each other for a beat, then both give one firm nod. CAMERA: still."),
   (4.8, 7.0, "Không khí bên cạnh Doge XOẮN lại thành một lỗ xoáy tối đen.", "Lùi ra, qua vai Doge", "hard cut, over the dog's shoulder: the empty air next to him twists like cloth wrung by a hand into a spiral with a dark round hole in its centre, dust and pebbles are drawn toward it. Nobody is visible inside yet. CAMERA: slow pull back.")],
  snd="SOUND: deep straining hum and distant pounding; heavy breathing; a short silence at 3.4s; a warped sucking, twisting tone from 4.8s that grows. No spoken words."),
 # ---------------- 6B: Boxing Cat ----------------
 'f2-6b/1': dict(so='6B-1', ten='Boxing Cat bước ra: đi chậm, mọi thứ lao vào đều tan biến, rồi tăng tốc', dau='6/6B-1c.png', lock=[BOX, "- HIS AURA: a pale gold aura hugging his body a hand's width away, like heat over a road; later it grows like a flame with a few thin red-black lightning cracks inside. Anything that touches it turns to dust instantly."],
  map="the boxer cat comes out of the spiral and always moves toward the RIGHT side of the screen, where the sphere is; rocks and tentacles come at him from both sides.",
  nhip=[
   (0.0, 1.8, "Từ lỗ xoáy, Boxing Cat thong thả bước ra. Từng bước chậm, nặng, tay buông thõng, mặt tỉnh queo.", "Thấp, trước mặt, lùi rất chậm", "exactly @image_1, instantly moving: he walks out of the spiral slowly and heavily, totally relaxed, arms loose, blank calm stare. CAMERA: very low in front of him, backing away slowly."),
   (1.8, 2.6, "Chèn cận vai + lông: một lớp hào quang vàng nhạt bật lên quanh người (chớp 2 lần).", "Đặc tả vai, cắt nhanh", "hard cut, extreme close-up of his shoulder and arm fur: the fur ripples as a pale gold aura flickers on around him, two quick flashes. CAMERA: still, very tight."),
   (2.6, 4.2, "Một tảng đá to bay thẳng vào mặt nó: chạm hào quang cách người một gang tay là VỠ VỤN thành bụi, tan biến. Nó không chớp mắt, vẫn bước.", "Ngang, rộng vừa", "hard cut, medium side shot: a huge slab flies straight at his head; a hand's width from him it touches the aura and crumbles into fine dust that blows away to nothing; he does not blink and keeps walking. CAMERA: still, then a small jolt on the hit."),
   (4.2, 5.6, "Xúc tu quất tới tấp, đá văng tới từ mọi phía: thứ gì chạm vào hào quang cũng tan thành bụi. Nó đi xuyên qua màn bụi, bước nhanh hơn.", "Bám theo bên hông", "hard cut, side tracking: black tentacles whip at him and dozens of rocks fly at him from every side; every one that touches the aura bursts into dust and vanishes; he walks straight through the drifting dust, faster now, without looking. CAMERA: tracking beside him."),
   (5.6, 6.4, "Cận mặt: vẫn tỉnh queo. Hào quang đập ra một vòng, mọi mảnh vụn quanh nó bay biến.", "Cận mặt, chớp đảo màu", "hard cut, close-up of his blank face: one pulse of the aura pushes out in a ring and every piece of debris around him turns to dust at once; one single frame of inverted colours on the pulse. CAMERA: still."),
   (6.4, 8.2, "Chuyển sang chạy. Hào quang bốc cao như lửa, tia sét đỏ đen lách tách bên trong. Mỗi bước đất vỡ thành hố.", "Sát đất, ngang", "hard cut, ground level side view: he breaks into a run, the aura flares up like a flame with thin red-black lightning crackling in it, every footstep blows a small crater and a ring of dust. CAMERA: racing along the ground beside him."),
   (8.2, 10.0, "Tăng tốc tối đa: cả người đổ về trước, lao như viên đạn về phía quả cầu; đá chắn đường tan bụi trước khi kịp chạm.", "Bám song song, giữ trọn người", "hard cut: full speed, his whole body leans forward, he shoots toward the RIGHT like a bullet, rocks in his path turn to dust before they reach him, a long dust trail behind; keep his whole body clearly in frame until the very last frame. CAMERA: tracking alongside him at full speed.")],
  snd="SOUND: a deep spiral whoosh closing; slow heavy footsteps with a low boom each, getting closer together; a low aura hum switching on at 1.8s; a rock crumbling into sand with a soft hiss at 3.2s instead of an impact; many quick hissing crumbles and whip cracks dying out at 4.2s; one deep pulse at 5.6s; crackling electricity and rapid ground explosions from 6.4s; a long rushing wind at full speed."),
 'f2-6b/2': dict(so='6B-2', noi='6B-1', ten='Lao thẳng về Friend, xúc tu đạp xuống, CLAP (NỐI khung cuối 6B-1)', dau='6/6B-2.png', lock=[BOX + " Pale gold flame-like aura with thin red-black lightning; anything that touches it turns to dust.", CAU + " Broken open on one side, tentacles out.", "- THE BLACK PAWS (only in the last shot): two smooth purple-black cat paws, nothing else of that cat is shown."],
  map="the boxer cat always runs in a straight line from LEFT to RIGHT, toward the sphere at the far RIGHT. He never dodges.",
  nhip=[
   (0.0, 1.6, "Boxing Cat lao thẳng, không né gì cả: đá, xúc tu lao vào đều tan thành bụi trước hào quang.", "Bám song song, rất nhanh", "exactly @image_1, instantly moving: he sprints in a dead straight line, never dodging; rocks and tentacle tips that hit his aura burst into dust and vanish. CAMERA: racing beside him."),
   (1.6, 3.0, "Toàn cảnh: một vệt vàng nhỏ xé thẳng một đường qua bình nguyên đổ nát, thẳng tới quả cầu khổng lồ.", "Rất rộng, đứng yên", "hard cut, extreme wide shot: a tiny gold streak cuts one perfectly straight line across the ruined plain toward the giant cracked sphere, a wall of dust rising along the line. CAMERA: locked."),
   (3.0, 4.4, "Đã tới sát chân quả cầu, nó che kín bầu trời. Nó vẫn không giảm tốc.", "Thấp, trước mặt, ngước lên", "hard cut, low front angle: the sphere now fills the whole sky ahead of him, tentacles hanging over him like towers; he does not slow down at all. CAMERA: backing away in front of him."),
   (4.4, 5.8, "Một xúc tu to như toà tháp đạp thẳng xuống người nó, bóng đen phủ kín.", "Từ chỗ nó nhìn thẳng lên", "hard cut, from the ground looking straight up past him: one tentacle as thick as a tower stomps straight down on him, its shadow swallows the frame. CAMERA: still, the tentacle rushing into the lens."),
   (5.8, 7.0, "CLAP! Hai bàn tay đen vỗ vào nhau.", "Cực cận hai bàn tay", "hard cut, extreme close-up: two black cat paws slam together: CLAP. The picture cuts to white. CAMERA: dead still.")],
  snd="SOUND: rushing wind and rapid ground explosions; soft hissing crumbles as things turn to dust; a long tearing whoosh at 1.6s; a deep groan of the sphere at 3s; a huge falling roar at 4.4s; one huge crisp CLAP at 6s ringing out."),
 'f2-6b/3': dict(so='6B-3', ten='Ánh sáng của những người đã ngã', dau='6/6B-3c.png', lock=[BOX, CAU + " It hangs right above him like a ceiling."],
  map="the boxer cat stands at the bottom centre-left; the sphere fills the whole top of the frame above him.",
  nhip=[
   (0.0, 1.5, "Đổi chỗ xong, Boxing Cat hiện ra ở góc khác ngay DƯỚI ĐÁY quả cầu, hạ thấp người, kéo nắm đấm ra sau như lò xo.", "Sát đất, ngước lên", "exactly @image_1, instantly moving: he has just appeared in a new spot right under the sphere, close; he drops low into a wide stance and cocks his fist far back past his shoulder like a spring, dust slides away from his feet, the sphere groans above him. CAMERA: very low, slow push in."),
   (1.5, 3.4, "Khắp chiến trường, từ những người nằm xuống, từng đốm sáng vàng bay lên.", "Toàn cảnh rất rộng, trên cao", "hard cut, high wide shot over the whole ruined battlefield: from the small fallen figures lying everywhere, hundreds of warm golden lights rise and stream together like a river toward one point. CAMERA: gliding over them."),
   (3.4, 5.0, "Dòng sáng xoắn quanh cánh tay, dồn hết vào nắm đấm. Gió cuộn thành lốc quanh người, đất lún thành vòng, đá nhấc lên.", "Cận cánh tay, chạy dọc tới nắm đấm", "hard cut, close-up travelling along his arm: the threads of light wrap around it and pour into his fist, his fur lifts, his whole arm glows and swells with power; wind spirals around him into a huge vortex, the ground caves in around his feet in a ring and rocks float up. CAMERA: gliding from shoulder to fist."),
   (5.0, 6.4, "Sau lưng nó thoáng hiện bóng của tất cả những người đã ngã, cùng đưa tay đẩy.", "Thấp, sau lưng, lùi nhẹ", "hard cut, low behind him: for a moment soft golden silhouettes of many small cats and dogs stand behind him, each with one paw on his back. CAMERA: gentle pull back."),
   (6.4, 8.0, "Hạ thấp thêm, nắm đấm kéo hết cỡ. Mặt vẫn tỉnh, mắt nhìn thẳng lên. Mọi tiếng động TẮT.", "Cận mặt, đứng yên", "hard cut, close-up: he sinks even lower, the glowing fist cocked all the way back; his blank calm face lit by gold, he looks straight up, everything goes still, dust hangs in the air. Stops just before the punch. CAMERA: dead still.")],
  snd="SOUND: groaning rock above; soft rising chimes of light at 1.6s made of wind and glass, no melody; a growing power hum at 3.4s; a warm deep swell at 5s; then total silence from 6.4s."),
 # ---------------- 6C: cú móc, phong ấn ----------------
 'f2-6c/1': dict(so='6C-1', noi='6B-3', ten='Cú móc hất quả cầu khỏi hành tinh (NỐI khung cuối 6B-3)', dau='6/6C-1.png', lock=[BOX, CAU],
  map="the boxer cat is at the bottom, the sphere directly above him; everything goes straight UP.",
  nhip=[
   (0.0, 1.2, "Lặng nửa giây. Nắm đấm vung từ dưới lên.", "Cực thấp, đứng yên rồi hất lên", "exactly @image_1: half a second of complete stillness, then his fist swings up from the ground in one huge uppercut. CAMERA: dead still, then whips up with the fist."),
   (1.2, 2.6, "TRÚNG đáy quả cầu. Cú đấm to nhất cả phim, nổ bùng một cột gió + sáng lên trời.", "Nghiêng, khựng đúng lúc chạm, rồi giật lùi", "hard cut, tilted low angle: the fist hits the bottom of the sphere, a split second of stillness, then all the force goes off; the strongest punch of the whole film: a colossal explosion of wind and gold light blasts straight upward in a widening column, shockwave rings, fill the frame with huge hand-drawn effects. CAMERA: frozen at the contact, then thrown back."),
   (2.6, 4.0, "Mặt đất lún thành hố, quả cầu to bằng ngọn núi bị nhấc bổng lên.", "Toàn cảnh rất rộng", "hard cut, extreme wide shot: the whole plain sinks under him and the mountain-sized sphere is torn off the ground and shoots upward. CAMERA: shaking, tilting up."),
   (4.0, 5.6, "Bay xuyên tầng mây, khoét một lỗ tròn khổng lồ giữa trời đỏ.", "Từ dưới đất nhìn thẳng lên", "hard cut, straight up from the ground: the sphere punches through the red clouds and blows a perfect round hole in them, black space and stars show behind it. CAMERA: locked."),
   (5.6, 7.0, "Nhìn từ ngoài vũ trụ: quả cầu vọt ra khỏi hành tinh.", "Ngoài vũ trụ, đứng yên, rất rộng", "hard cut to OUTER SPACE, black with sharp stars: from the curved edge of the planet a small stone ball shoots out of a round hole in the red clouds and flies away. CAMERA: locked, silent."),
   (7.0, 8.0, "Boxing Cat đứng dưới hố, tay vẫn giơ cao, khói bốc lên từ nắm đấm.", "Thấp, lùi chậm", "hard cut, low angle: he stands alone in the crater with his fist still raised to the sky, smoke rising from it, same blank face. CAMERA: slow pull back.")],
  snd="SOUND: total silence for half a second; a rising whoosh; one gigantic punch impact at 1.4s with a long earth-shaking boom; tearing ground; a sonic boom at 4.2s; muffled near silence in space; soft wind and drifting dust at the end."),
 'f2-6c/2': dict(so='6C-2', ten='Ninja bắn cột sáng phong ấn', dau='6/6C-2.png', lock=[NINJA],
  map="the ninja cat is in the middle of the carved seal on the ground; the round hole in the clouds is straight above him.",
  nhip=[
   (0.0, 1.2, "Ninja đập bàn tay xuống giữa đồ trận.", "Sát đất, lao vào bàn tay", "exactly @image_1, instantly moving: he slams his raised paw down onto the centre of the seal, ribbons whipping. CAMERA: rushing down with the paw."),
   (1.2, 2.6, "Cả đồ trận khổng lồ bừng sáng vàng, chạy ra tới chân trời. Ninja ngửa mặt hét.", "Cận mặt rồi vọt lên cao", "hard cut: the whole enormous seal lights up gold from his paw out to the horizon; he throws his head back and shouts with all his strength. CAMERA: from his face rocketing straight up."),
   (2.6, 4.0, "Một cột sáng khổng lồ phóng từ mặt đất qua lỗ mây, lên thẳng vũ trụ.", "Từ rất xa, đứng yên", "hard cut, extreme wide shot of the ruined land: one colossal pillar of golden light shoots from the seal through the round hole in the clouds up into space. CAMERA: locked, shaking.")],
  snd="SOUND: one heavy slam at 0.8s; a deep hum igniting and spreading; a wordless roar of effort drowned in the light; a tremendous rising beam blast at 2.6s."),
 'f2-6c/3': dict(so='6C-3', ten='Friend gào thét, bị nuốt mất', dau='6/6C-3.png', lock=[GIANT, "- THE STONE SPHERE: broken open, the lower half of the giant is still locked inside.", "- THE PLANET: dark purple land under swirling red clouds, with one round hole in the clouds."],
  map="OUTER SPACE. The giant in the broken sphere is at the CENTRE-RIGHT, the planet at the LOWER LEFT; the light comes from the planet, from the lower left.",
  nhip=[
   (0.0, 1.6, "Ngoài vũ trụ: Friend đã thoát ra nửa người, gào lên, vươn xúc tu bơi ngược về hành tinh.", "Rất rộng, trôi chậm", "exactly @image_1, instantly moving: the giant tears at the rock around its waist, roars, its tentacles claw through empty space back toward the planet. CAMERA: slow drift."),
   (1.6, 2.8, "Cận mặt: nụ cười lại toác ra, tưởng sắp quay về được.", "Cận mặt Friend", "hard cut, close-up: the wide grin comes back, the two eyes lock on the planet, which is reflected in them. CAMERA: creeping in."),
   (2.8, 4.4, "Cột sáng vàng từ hành tinh bắn tới, trùm lấy cả quả cầu.", "Từ phía hành tinh, lao theo tia", "hard cut, flying with the light: a colossal golden beam shoots out of the hole in the clouds and swallows the sphere and the giant, glowing rings close around its neck, arms and tentacles one after another. CAMERA: racing along the beam."),
   (4.4, 6.2, "Sau lưng nó mở ra một vòng xoáy đen. Nó bị kéo vào, gào thét điên cuồng, bám lấy mép.", "Cận, rung, bị hút theo", "hard cut: behind it a gigantic black whirlpool ringed with gold opens in space; the giant is dragged in backwards, thrashing with rage, tentacles gripping the rim. CAMERA: shaking, sucked toward it."),
   (6.2, 7.2, "Xúc tu cuối cùng tuột ra. Vòng xoáy khép lại.", "Đứng yên", "hard cut: the last tentacle slips off the rim, the whirlpool snaps shut to a single point of light. CAMERA: still."),
   (7.2, 8.0, "Chỉ còn vũ trụ trống không, im lặng.", "Rất rộng, đứng yên", "wide shot: empty black space, quiet stars, the planet turning slowly, a few small stones drifting. CAMERA: locked.")],
  snd="SOUND: muffled space: a distorted furious roar as if under water; a low laugh-like growl at 1.6s, no words; a tremendous beam at 2.8s; locking rings like giant bells without melody; a howling vacuum at 4.4s rising to a scream and cut off dead at 7s; then complete silence."),
 # ---------------- 6D: Luân Hồi Thiên Sinh ----------------
 'f2-6d/1': dict(so='6D-1', ten='"Xong chưa?" Còn một việc cuối', dau='6/6D-1b.png', look=BM, lock=[PAIN + " Cloak torn.", NINJA + " Worn out, sitting."],
  map="the calico cat stands at the RIGHT, the ninja cat sits at the LEFT.",
  nhip=[
   (0.0, 2.4, "Trời hửng sáng. Ninja ngồi dựa đá thở dốc, Depressed đứng nhìn trời. (chỗ trống để anh lồng thoại)", "Ngang tầm mắt, gần như đứng yên", "exactly @image_1, gently moving: both breathe slowly, the red clouds are gone, dust glitters in the first light, the cloak and ribbons stir. CAMERA: almost still."),
   (2.4, 4.2, "Ninja chậm rãi lắc đầu: không thắng được nó, chỉ đẩy nó đi thôi.", "Cận mặt Ninja", "hard cut, close-up of the ninja cat: he looks up from under his headband and slowly shakes his head once, mouth closed. CAMERA: still."),
   (4.2, 6.0, "Depressed nhìn những người nằm la liệt, rồi gật đầu.", "Cận mặt Depressed, lia theo mắt nó", "hard cut, close-up of the calico cat: his ringed eyes move slowly over the battlefield, he closes them, opens them again and nods, calm. His mouth stays closed. CAMERA: very slow push in."),
   (6.0, 8.0, "Nó bước tới mép đá, nhún chân, nhảy vút lên trời.", "Sau lưng nó, hất ngước lên", "hard cut, from behind: he walks to the edge, the first light on his cloak, bends his knees and leaps up into the sky; the camera rises with him and keeps him in the frame, floating high above the ruins at the end. CAMERA: rising with him.")],
  snd="SOUND: soft morning wind, tired breathing, a few pebbles; cloth rustling; a gentle but powerful leap at 7s."),
 'f2-6d/2': dict(so='6D-2', noi='6D-1', ten='Hiến đôi mắt, Luân Hồi Thiên Sinh (NỐI khung cuối 6D-1)', dau='6/6D-2.png', look=BM, lock=[PAIN],
  map="the calico cat floats at the LEFT of centre, the ruined world is far below.",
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
 'f2-6e/3': dict(so='6E-3', ten='Nụ cười cuối của Depressed', dau='6/6E-3.png', look=BM, lock=[PAIN + " Eyes always closed, a small warm smile. He dissolves into light, no wound."],
  map="the calico cat floats at the LEFT of centre, the flakes of light drift away to the RIGHT and up.",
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
