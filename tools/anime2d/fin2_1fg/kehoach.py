import json, os
D = os.path.join(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')), 'out', 'fin2-1fg')   # nháp ở out/fin2-1fg
LOOK = ("LOOK: 2D hand-drawn Japanese TV action anime: bold black ink outlines, flat cel shading with hard two-tone shadows, big solid black masses, very few lines on bodies, "
        "effects drawn as flat graphic shapes with ink outlines, smear frames and speed lines on fast moves, normal real-time speed. Colour palette only black, dark purple, blood red and white "
        "(golden yellow only for the lightning). Keep exactly the characters, poses, proportions, colours and composition of the key images. No 3D render, no photoreal texture, no text, no letters.")
CHAR = {
 'friend': "The black monster: one flat pitch-black silhouette, two pointed ears, NO eyes, two white jagged grins stacked one above the other, five thick straight legs, no arms, thin blood-red rim. Gigantic, taller than the clouds.",
 'chill': "The dog: tan head, long blunt snout, big black nose, two tall upright ears, light grey sweater, pale blue jeans, red sneakers, tall slim body; iron chains wrap his body and pull both arms out to the sides. He stays chained in place.",
 'giga': "The muscular man: bare chest, short dark swept-back hair, short dark beard, dark jeans, black boots, strictly black, white and grey colours, calm face.",
 'gigato': "The colossus: the same man grown taller than the clouds, upper body hugely swollen (giant shoulders, chest, arms), small head with swept hair and beard, normal grey skin, dark jeans, white steam pouring off his shoulders. Never red, never skinless in his final form.",
 'xuong': "The transforming giant: first a gigantic bone skeleton of the colossus (huge shoulders, small skull), then red skinless muscle with pale tendon bands growing over it; steam pours off nonstop.",
 'tia': "The beam: blinding white core with pale lavender inside, long black ink streaks, blood-red glowing edge, as wide as a city block. Never pink, never yellow, never blue.",
}
AVOID = "AVOID: extra characters, extra limbs, morphing faces, text, logos, 3D look, pastel colours, camera shake that hides the action."
# so, canh, ten, giay, nhip, dau(None=nối), cuoi, noi, nv, vi, en
S = [
 ('1F-1','f2-1f','Friend nén năng lượng',3,'12 hình/giây (on 2s)','00','01',True,['friend'],
  "Nối thẳng khung cuối clip 1E. Máy đẩy chậm vào đầu Friend. Friend cúi đầu xuống, hai miệng cười há ra, năng lượng tím trắng bị hút về MỘT điểm sáng giữa hai hàm. Nửa giây cuối lặng hẳn.",
  "The camera slowly pushes in on the black monster. It lowers its enormous head toward the camera, its two grins part, and the purple-white energy around it is sucked into ONE tiny blinding white point between its jaws. The last half second is completely still, the point trembling. Ends exactly as @image_2."),
 ('1F-2','f2-1f','Friend bắn',2,'24 hình/giây','02','03',False,['friend','tia'],
  "Cắt sang cận ngang đầu Friend (Friend bên trái, nhìn sang phải). Quả cầu sáng trong miệng phình lên rồi BẮN: cột tia khổng lồ phụt ra sang phải, vòng xung kích nổ ở miệng, đầu Friend giật ngược vì lực giật.",
  "Side view, the monster's head on the left facing right. The ball of light in its mouth swells, then it FIRES: a colossal beam blasts out to the right and widens like a cone, ring shockwaves burst at its mouth, its head jolts back from the recoil. Ends exactly as @image_2."),
 ('1F-3','f2-1f','Tia huỷ diệt phố',3,'24 hình/giây','04','05',False,['tia'],
  "Toàn cảnh trên cao nhìn ngang đại lộ (tia đi trái sang phải). Đầu tia lao vào từ mép trái, quét qua: dãy nhà dọc đường bong tróc, vỡ vụn, cột lửa và đá bay tung, mặt đất nứt theo vòng xung kích. Máy rung theo lực.",
  "High aerial side view over the avenue, the beam travelling from left to right. Its head enters from the left edge and sweeps across: every building along its path peels apart and disintegrates, fire columns and chunks of concrete flying outward, the ground cracking under a shockwave ring. Camera shake from the force. Ends exactly as @image_2."),
 ('1F-4','f2-1f','Tia lao về phía Chill',2,'24 hình/giây','06','07',False,['tia','chill'],
  "Sau vai Chill bị xích (chỉ thấy vai, tai, tay bị xích ở góc dưới trái), nhìn dọc đại lộ: tia từ một điểm sáng xa lao tới, phình to dần đến khi chiếm gần kín khung.",
  "Over the shoulder of the chained dog (only his shoulder, ear and chained arm in the bottom-left corner), looking up the avenue: the beam grows from a far bright point into a wall rushing at the camera until it fills almost the whole frame, buildings peeling away on both sides. Ends exactly as @image_2."),
 ('1G-1','f2-1g','Bốt đạp xuống',2,'24 hình/giây','08','09',False,['giga'],
  "Máy nằm sát mặt đường nhìn về phía tia. Một chiếc bốt đen ĐẠP ẦM xuống ngay trước ống kính, mặt đường nứt toác, đá vụn bật lên.",
  "Camera lying on the asphalt, facing the oncoming beam light. A huge black boot SLAMS down right in front of the lens, the asphalt cracking open, debris jumping up. Ends exactly as @image_2."),
 ('1G-2','f2-1g','Gigachad đứng chắn',2,'12 hình/giây (on 2s)','10','11',False,['chill','giga','tia'],
  "Sau lưng Chill bị xích: Gigachad trượt ngang vào khoảng giữa Chill và tia, bụi kéo dài sau gót, dừng lại đứng vững, quay lưng về Chill, mặt hướng về tia, bình thản.",
  "Behind the chained dog: the muscular man slides in sideways into the gap between the dog and the beam, a long dust trail behind his boots, and stops standing firm, his back to the dog, facing the oncoming beam, perfectly calm. Ends exactly as @image_2."),
 ('1G-3','f2-1g','Cận mắt',2,'8 hình/giây (on 3s)','12','13',False,['giga'],
  "Cực cận một mắt Gigachad, lạnh tanh. Ánh tia phản chiếu trong tròng mắt to dần, ánh sáng hắt lên mặt mạnh dần. Mắt không chớp.",
  "Extreme close-up of one calm, cold eye of the man. The reflection of the beam in his iris grows brighter and bigger, the light on his face gets stronger. He does not blink. Ends exactly as @image_2."),
 ('1G-4','f2-1g','Cắn tay',2,'8 hình/giây (on 3s)','14','15',False,['giga'],
  "Cận mặt Gigachad: thong thả đưa cạnh nắm tay lên miệng, răng cắn vào (cử chỉ biến thân, không máu). Mắt vẫn bình thản.",
  "Close-up of the man's face: he calmly raises his clenched fist to his mouth and sets his teeth against the side of it, a determined transformation ritual gesture, no blood. His eyes stay calm. Ends exactly as @image_2."),
 ('1G-5','f2-1g','Sét vàng giáng',2,'24 hình/giây','16','17',False,['giga'],
  "Trên cao nhìn thẳng xuống đại lộ, Gigachad bé xíu giữa đường. Cột sét vàng khổng lồ giáng thẳng xuống đúng chỗ anh, loé sáng, vòng bụi toả trên mái nhà.",
  "Looking straight down from high above the avenue, the man tiny in the middle of the road. A gigantic column of golden-yellow lightning strikes exactly where he stands: blinding flash, branching bolts, rings of dust blasting across the rooftops. Ends exactly as @image_2."),
 ('1G-6','f2-1g','Tay xương bóp mái nhà',3,'12 hình/giây (on 2s)','18','19',False,['xuong'],
  "Ngước từ mặt đường: cột khói trắng nơi sét đánh, một cánh tay XƯƠNG khổng lồ vươn ra khỏi khói rồi đập xuống bóp nát một mái nhà, bê tông nổ tung.",
  "Looking up from the street: a column of white steam where the lightning struck; a gigantic SKELETAL arm reaches out of the steam, then slams down and crushes a rooftop, concrete exploding. Ends exactly as @image_2."),
 ('1G-7','f2-1g','Cơ mọc lên',3,'12 hình/giây (on 2s)','20','21',False,['xuong'],
  "Góc ngước: bộ xương khổng lồ cao hơn nhà trong khói. Cơ đỏ và gân trắng bò dần lên, quấn kín khung xương, nửa mặt còn trơ xương, khói phụt liên tục.",
  "Worm's-eye view: the giant skeleton stands taller than the buildings inside the steam. Red muscle bundles and pale tendon bands crawl over it and wrap the whole frame of bones, half the face still bare skull, steam blasting off nonstop. Ends exactly as @image_2."),
 ('1G-8','f2-1g','Da phủ kín',3,'12 hình/giây (on 2s)','21','22',True,['gigato'],
  "Nối thẳng đoạn trước, cùng góc máy. Da xám lan từ chân lên đầu phủ kín cơ, thân trên phình to thành đúng dạng to của Gigachad, khói bốc từ vai.",
  "Same camera. Grey skin spreads from the feet up to the head over the red muscle, the upper body swelling into the colossus with gigantic shoulders and a small head, steam rising from his shoulders. Ends exactly as @image_2."),
 ('1G-9','f2-1g','Tầm vóc khổng lồ',3,'12 hình/giây (on 2s)','23','24',False,['chill','gigato'],
  "Sau lưng Chill bé xíu, ngay trước mặt là hai chân khổng lồ (nhà chỉ tới mắt cá). Máy lia dọc lưng Gigachad lên tận vai và đầu: mây ngang ngực, ánh tia sáng rực phía trước mặt anh.",
  "From behind the tiny chained dog, the colossal boots and legs right in front of him, buildings only reaching the giant's ankles. The camera tilts up along the giant's back to his gigantic shoulders and small head: clouds cross at chest height, the beam's light blazing in the sky in front of him. Ends exactly as @image_2."),
 ('1G-10','f2-1g','Đưa hai tay chắn',2,'24 hình/giây','25','26',False,['gigato','tia','friend'],
  "Trên cao sau vai Gigachad nhìn dọc đại lộ, Friend bé xíu cuối đường. Anh đẩy thẳng hai lòng bàn tay ra, đầu tia lao tới sát tay, khói phụt ngược từ hai cánh tay.",
  "High angle from behind the colossus's shoulder looking up the avenue, the black monster tiny at the far end. He thrusts both open palms forward as the head of the beam rushes in until it almost touches them, steam blasting back off his arms. Ends exactly as @image_2."),
 ('1G-11','f2-1g','Xẻ đôi tia',3,'24 hình/giây','26','27',True,['gigato','tia'],
  "Nối thẳng đoạn trước. Tia đập vào tay: 1 khung âm bản, rồi tia RÁCH ĐÔI sang hai bên, đất sôi, đá bay, khói nóng thổi ngược. Khựng lực nửa giây rồi hai nửa tia tràn tiếp.",
  "The beam slams into his palms: one inverted black-and-white impact frame, then the beam RIPS IN TWO at his palms into two huge columns tearing past both sides, the ground boiling, rocks flying, hot steam blasting back. Hold the force for half a second, then the two halves surge on. Ends exactly as @image_2."),
 ('1G-12','f2-1g','Chill giữa hai chân',2,'8 hình/giây (on 3s)','28','29',False,['chill','gigato','tia'],
  "Sau lưng Chill nhìn lên giữa hai gót chân khổng lồ: hai dòng tia gầm rú sượt qua hai bên, chỗ Chill tối và yên. Máy lùi nhẹ ra cho thấy Chill bé xíu dưới chân Gigachad.",
  "From behind the small chained dog looking up between the two colossal heels: two roaring rivers of beam rush past on both sides while the space around the dog stays dark and calm. The camera pulls back gently, showing how tiny the dog is under the giant. Ends exactly as @image_2."),
 ('1G-13','f2-1g','Nổ trắng',2,'24 → 8 hình/giây','30','31',False,['gigato','tia'],
  "Trên cao sau lưng Gigachad: anh dang rộng hai tay đỡ trọn, hai nửa tia phình to, ánh sáng dâng lên rồi nổ trắng xoá cả màn, chỉ còn bóng mảnh vụn.",
  "High angle from behind the colossus: he spreads both arms wide and takes the full force, the two halves of the beam swell enormously and the light rises into a total white-out, only black silhouettes of debris left. Ends exactly as @image_2."),
]
kh = {}
for so, canh, ten, giay, nhip, dau, cuoi, noi, nv, vi, en in S:
    full = ("This is the direct continuation of the previous shot. @image_1 is the LAST FRAME of that shot: start from exactly this moment, same characters, same place, same light, same camera, no cut at the start.\n\n" if noi else "@image_1 is the first frame, @image_2 is the last frame.\n\n") \
        + en + "\n\nCHARACTERS (copy exactly from the key images, never redesign):\n" + "\n".join('- ' + CHAR[x] for x in nv) + "\n\n" + LOOK + "\n" + AVOID
    open(f"{D}/cau/{so}.txt", 'w').write(full)
    usd = round(giay * 0.049, 2)
    kh.setdefault(canh, []).append({'so': so, 'ten': ten, 'giay': giay, 'nhip': 'nhịp ' + nhip, 'keys': ['mg-' + dau, 'mg-' + cuoi], **({'noi': True} if noi else {}),
        'model': 'Kling 4.5 · nháp 480p', 'usd': usd, 'cau': vi, 'cau_en': full, 'tt': 'cho'})
for c, L in kh.items(): json.dump(L, open(f"{D}/kh_{c}.json", 'w'), ensure_ascii=False, indent=1)
print({c: (len(L), sum(x['giay'] for x in L), round(sum(x['usd'] for x in L), 2)) for c, L in kh.items()})
