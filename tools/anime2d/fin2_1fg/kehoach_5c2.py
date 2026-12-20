# Cảnh 5C (tiếp) — chèn giữa 5C-2 và 5D-1 (anh 20/12: "1 phần nối tiếp sau cái 5C này: Friend quét 1 xúc tu đánh bay Doge, bắn mưa xúc tu hàng vạn cái;
#   Joninn Cheems xuất hiện kẻ tường gió chặn hết; mang kiếm chạy về phía Friend vừa chạy vừa chém đứt xúc tu, nhảy lên 1 xúc tu to chạy dọc trên đó, bật về phía Friend,
#   rút kiếm lao xuyên qua nó; từ từ đóng kiếm lại, Friend phía sau lập tức bị chém mất 1 góc vai lớn và dọc đôi bầu trời").
# 4 clip Kling 10s. TRỤC: Friend luôn ở BÊN TRÁI / phía xa (như khung cuối 5C-2), Doge văng sang PHẢI; Joninn chạy từ phải → trái về phía Friend, lướt xuyên qua vai PHẢI của nó.
#   5C-3 nối từ 5C-2 (--noi-tu, giây 8.4) · 5C-4 = khung cuối 5C-3 + GPT vẽ CHÈN Cheems (luật 3 CLAUDE.md, anh 20/12) · 5C-5 nối từ 5C-4 · 5C-6 = đòn kết liễu, clip riêng (VỤT → IM → DƯ CHẤN), nối từ 5C-5.
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_5c2.py [--thu] [--anh 5C-3,…|het] [--clip 5C-3,…]
# Tạo clip (CHỈ khi anh gật): node tools/x/kling.js --start <dau> | --noi-tu <clip trước> [--noi-tai s] --prompt-file out/fin2-1fg/5/<số>.en.txt --dur 10 --out out/fin2-1fg/5/<số>.mp4 --go
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kehoach_5 as k5
k4 = k5.k4
GIANT, DOGE = k5.GIANT, k5.DOGE
JON = ("- THE SWORDSMAN DOG (the chubby shiba from the model sheet): real dog anatomy, round pear-shaped chubby body, red-orange fur with a darker reddish patch on the shoulder, "
       "cream-white muzzle, cheeks and chest, small black nose, small narrow sleepy squinting eyes and a tiny shy smirk, face never changes. A wide conical pale-yellow woven straw hat "
       "sitting low, a long dark blue-teal cloak knotted under his chin, a brown belt, one katana in a black scabbard on his left side, a curled fluffy tail. He runs on all four legs "
       "and rises onto his short hind legs only to draw and cut. Never a human body. He is tiny next to the giant.")
WIND = " His wind is pale cyan-white, drawn as sharp swirling streaks, never pink."
P = {
 'f2-5c2/3': dict(so='5C-3', ten='Friend quét bay Doge, bắn mưa xúc tu', dau='5/5C-3_dau.png', lock=[DOGE + " His legs are in tight glossy black trousers.", GIANT.replace('copy @image_1 exactly', 'exactly as in @image_1')],
  map="the giant lies in the crater on the LEFT and behind; the buff dog stands at the RIGHT with his back to us. The tentacle sweeps from LEFT to RIGHT, he flies off to the RIGHT.",
  nhip=[
   (0.0, 1.3, "Doge vừa đứng dậy. Hai con mắt Friend đảo phắt về phía nó, nụ cười toác rộng.", "Qua vai Doge, đẩy vào chậm", "exactly @image_1, instantly moving: the dog straightens up, breathing hard; the giant's two eyes snap onto him and the crescent grin splits wider. CAMERA: over his shoulder, slow push in."),
   (1.3, 2.4, "Một xúc tu khổng lồ bật ra từ đám lông, quét ngang mặt đất về phía Doge.", "Thấp, rất rộng, lia theo xúc tu", "hard cut, low extreme wide: one colossal tentacle bursts out of the fur and sweeps flat across the crater from the LEFT, ploughing up rock. CAMERA: whip pan with it."),
   (2.4, 3.4, "TRÚNG. Doge bị quật văng sang phải.", "Giật mạnh rồi khựng", "hard cut, medium: the tentacle smashes into the dog's whole body, a split second of stillness, then he is hurled away to the RIGHT. CAMERA: violent jolt."),
   (3.4, 5.0, "Doge lộn nhào qua đống đá, đâm sầm vào vách hố, bụi tung.", "Rộng, chạy theo Doge", "hard cut, wide: he tumbles across the rubble and crashes into the crater wall far on the RIGHT, rocks cave in over him. CAMERA: tracking him, shaking."),
   (5.0, 6.6, "Friend nhổm dậy, cả bộ lông dựng ngược, hàng vạn mũi xúc tu nhọn mọc tua tủa chĩa về phía Doge.", "Sát đất ngước lên, đẩy chậm", "hard cut, low angle: the giant rises, its whole fur bristles and countless thin pointed tentacle tips sprout from its body, all aiming to the RIGHT. CAMERA: slow push up."),
   (6.6, 7.8, "Mưa xúc tu phóng ra, phủ kín bầu trời đỏ như mưa giáo đen.", "Toàn cảnh rất rộng, ngước lên", "hard cut, extreme wide sky: the tentacles launch all at once and arc across the red sky like a storm of black spears. CAMERA: tilt up, locked."),
   (7.8, 10.0, "KẾT: vô vàn xúc tu nhọn đâm thẳng về phía Doge đang nằm gượng dậy trong đống đá, mũi nhọn lao sát tới, phủ kín nửa trên khung, CHƯA chạm.", "Thấp sau lưng Doge, mũi xúc tu lao về phía máy", "hard cut, low behind the dog lying half up in the rubble at the bottom RIGHT, his back and head in frame: thousands of sharp black tentacles stab straight at him from the upper LEFT, a dense wall of points rushing closer and closer, filling the upper half of the frame. They have NOT hit him yet; hold on the points almost touching. CAMERA: still, a tiny push.")],
  snd="SOUND: a low growl; a heavy whoosh at 1.3s; a huge body impact at 2.4s; rocks tumbling and a crash at 4s; a bristling hiss at 5s; a roaring storm of whooshes from 6.6s, a piercing rising shriek of thousands of points rushing in until the very end, no impact."),
 'f2-5c2/4': dict(so='5C-4', ten='Joninn Cheems đáp xuống chắn trước Doge, tường gió chặn hết mưa xúc tu', dau='5/5C-4_dau.png', cuoi='5/5C-4_cuoi.png', lock=[JON + WIND, DOGE + " His legs are in tight glossy black trousers. He lies on the rubble behind the swordsman and barely moves.", GIANT.replace('copy @image_1 exactly', 'exactly as in @image_2, far away on the LEFT')],
  map="camera low behind the lying buff dog (bottom centre); the swordsman lands a little further ahead of him, back to us; the tentacle rain dives from the UPPER LEFT, the giant is out there on the LEFT. The wind wall rises between the swordsman and the tentacles.",
  nhip=[
   (0.0, 1.2, "Cheems vừa đáp xuống ngay trước mặt Doge, quay lưng về máy, áo choàng còn tung; mưa xúc tu ập tới nơi.", "Thấp sau lưng Doge, đẩy nhẹ", "exactly @image_1, instantly moving: the swordsman has just landed in front of the lying buff dog, his cloak still settling, the black spears dive toward them from the upper left. CAMERA: low behind the buff dog, slight push in."),
   (1.2, 2.3, "Rút kiếm, vạch một đường ngang trên không, để lại vệt gió xanh trắng.", "Cận ngang tay và lưỡi kiếm", "hard cut, side close-up: he draws the katana and cuts one wide horizontal line through the air, a thin pale cyan-white streak hangs where the blade passed. CAMERA: locked."),
   (2.3, 3.5, "Vệt đó dựng lên thành bức TƯỜNG GIÓ cao vút, xoáy cuộn.", "Thấp, lùi ra, ngước lên", "hard cut, low wide: the streak erupts upward into a tall curved wall of swirling cyan-white wind in front of him. CAMERA: pull back and tilt up."),
   (3.5, 5.8, "Hàng vạn xúc tu đâm sầm vào tường, vụn nát văng tung; tường phình ra nhưng đứng vững, che cho cả Doge.", "Sau lưng, rung mạnh", "hard cut, behind him with the buff dog lying behind: the spears slam into the wall by the thousands and shred into black fragments, the wall bulges and holds. CAMERA: heavy shake."),
   (5.8, 7.2, "Cận mặt dưới vành nón: mắt lim dim bình thản, gió quật áo.", "Cận mặt từ dưới, đẩy chậm", "hard cut, close-up from below under the hat brim: calm half-closed eyes, cloak whipping, cyan light flickering on his face. CAMERA: slow push in."),
   (7.2, 8.6, "Mưa tắt. Tường tan thành dải gió, mảnh đen rơi như tro.", "Rộng, đứng yên", "hard cut, wide: the last spears break, the wall unravels into ribbons of wind, black fragments fall like ash. CAMERA: locked."),
   (8.6, 10.0, "Joninn đứng quay lưng, nhìn thẳng về phía Friend xa xa, tay đặt lên chuôi kiếm.", "Thấp sau lưng, đứng yên", "hard cut, low behind him: he stands facing the giant far away on the LEFT, one front paw resting on the hilt. Ends exactly as @image_2. CAMERA: still.")],
  snd="SOUND: a soft landing thud and cloth snap; a clean blade swish at 1.2s; a rising howl of wind at 2.3s; hundreds of hard impacts and shredding from 3.5s; quiet wind at 5.8s; falling debris; one sword-guard tap at 9s."),
 'f2-5c2/5': dict(so='5C-5', ten='Lao về phía Friend, chém đứt xúc tu, chạy dọc xúc tu, bật lên', dau='5/5C-5_dau.png', cuoi='5/5C-5_cuoi.png', lock=[JON + WIND, GIANT.replace('copy @image_1 exactly', 'exactly as in @image_1')],
  map="the swordsman runs from the RIGHT toward the giant on the LEFT; tentacles lash down at him from both sides; one huge tentacle lies like a bridge rising toward the giant's face.",
  nhip=[
   (0.0, 1.4, "Joninn phóng đi về phía Friend, bụi tung sau gót, áo choàng bay dài.", "Thấp sau lưng, chạy theo", "exactly @image_1, instantly moving: he dashes off toward the giant, dust kicking up, cloak streaming. CAMERA: low, tracking behind him."),
   (1.4, 2.8, "Xúc tu quật xuống hai bên, nó vừa chạy vừa chém đứt từng cái.", "Ngang, chạy theo rất nhanh", "hard cut, side tracking: tentacles whip down from both sides, his blade flashes and slices each one in two without slowing. CAMERA: fast lateral track."),
   (2.8, 4.0, "Một khúc xúc tu bị chém rơi sượt qua máy.", "Cận, lia gắt", "hard cut, close: a severed tentacle piece spins past the lens, he runs through the gap behind it. CAMERA: whip pan."),
   (4.0, 5.2, "Xúc tu khổng lồ nện xuống chắn đường, nó nhảy phắt lên trên.", "Sát đất ngước lên", "hard cut, low angle: one colossal tentacle slams down in front of him, he leaps onto it. CAMERA: tilt up with the jump."),
   (5.2, 7.4, "Chạy dọc trên xúc tu to như cây cầu, lao thẳng lên phía mặt Friend.", "Trên cao sau lưng, bay theo", "hard cut, high behind him: he sprints up along the giant tentacle like a bridge toward the giant's face, wind streaks at each step. CAMERA: flying after him."),
   (7.4, 8.8, "Tới đầu xúc tu, đạp mạnh bật vút lên trời, tay đặt trên chuôi kiếm.", "Rộng, bóng đen trên trời đỏ", "hard cut, wide: at the tip he kicks off and soars toward the giant, a small silhouette against the red sky, paw on the sheathed hilt. CAMERA: locked."),
   (8.8, 10.0, "Hai con mắt Friend dõi theo nó, miệng há rộng; Cheems bay tới sát vai phải nó, tay nắm chuôi kiếm (= khung cuối).", "Mặt Friend chiếm 2/3 khung, Cheems bay tới bên phải", "hard cut, the giant's huge face fills the frame, its eyes track the tiny swordsman flying straight at it, mouth wide open. Ends exactly as @image_2. CAMERA: slow push.")],
  snd="SOUND: fast footsteps and cloth flapping; sharp blade swishes and wet slicing at 1.4s; a heavy slam at 4s; quick light steps on rubbery flesh; a powerful jump whoosh at 7.4s; a deep growl at 8.8s."),
 'f2-5c2/6': dict(so='5C-6', ten='Rút kiếm lướt xuyên qua Friend, đóng kiếm, vai đứt + trời xẻ đôi', dau='5/5C-6_dau.png', lock=[JON + WIND, GIANT.replace('copy @image_1 exactly', 'exactly as in @image_1')],
  map="the giant on the LEFT, the swordsman flies in from the RIGHT, passes through its RIGHT shoulder and lands far behind it; then the reverse angle: him in front facing us, the giant behind him.",
  nhip=[
   (0.0, 1.0, "Giữa trời, sát vai Friend: ngón cái đẩy chắn kiếm, một vệt lưỡi loé ra.", "Từ khung đầu đẩy vào cực cận tay", "exactly @image_1, instantly moving: in mid-air his paw tightens on the hilt, his thumb pushes the guard, a sliver of steel glints. CAMERA: fast push in to the paw."),
   (1.0, 1.6, "VỤT: nó biến mất, một vệt sáng mảnh xuyên thẳng qua vai Friend.", "Toàn cảnh, đứng yên", "hard cut, extreme wide: he vanishes, one thin pale streak passes straight through the giant's right shoulder in a single frame. CAMERA: locked."),
   (1.6, 3.0, "Nó đáp xuống xa phía sau, trượt dài, kiếm chĩa ngang.", "Ngược hướng, thấp", "hard cut, reverse angle, low: he lands far behind the giant in a low crouch, blade held out flat, sliding to a stop. CAMERA: still."),
   (3.0, 6.0, "IM LẶNG. Nó đứng dậy, chầm chậm tra kiếm vào vỏ, mắt nhắm. Friend sau lưng bất động.", "Trước mặt Joninn, đẩy rất chậm", "hard cut, him in front facing us, the giant behind him: total stillness, he slowly slides the katana back into the scabbard, eyes closed. Nothing else moves. CAMERA: very slow push in."),
   (6.0, 6.6, "Cạch. Chắn kiếm chạm miệng vỏ.", "Cực cận", "hard cut, extreme close-up: the guard clicks against the scabbard mouth. CAMERA: locked."),
   (6.6, 8.4, "Một đường mảnh hiện trên vai Friend, cả góc vai to trượt rời ra rơi xuống; cùng lúc đường chém chạy tiếp, xẻ đôi bầu trời mây đỏ.", "Toàn cảnh rất rộng, rung", "hard cut, extreme wide: a thin line appears across the giant's shoulder, a huge chunk of it slides off and falls, black ink bursting; the same line keeps going and splits the red sky and clouds in two. CAMERA: shaking."),
   (8.4, 10.0, "Bầu trời bị xẻ một vệt sáng, mảng vai đổ sập; Joninn bé xíu bước đi.", "Rộng, lùi chậm", "hard cut, wide: a bright gap cuts the sky in half, the shoulder chunk crashes down; the tiny swordsman walks away in the foreground. CAMERA: slow pull back.")],
  snd="SOUND: a tiny metal click; one razor-sharp whoosh at 1s; a sliding scrape at 1.6s; dead silence from 3s; one sharp clack at 6.2s; then a deep tearing rumble and a colossal crash at 6.8s; wind howling through the split sky."),
}
k4.P = P
if __name__ == '__main__': k4.chay()
