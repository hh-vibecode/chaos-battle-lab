# Cảnh 1F làm lại (anh 18/12 tối): GIỮ clip 1F-1 (Friend nén năng lượng), phần bắn tia làm LIỀN 1 clip (chỉ 2 nhân vật: Friend + Chill).
# Ảnh đầu = khung cuối 1F-1 (kling.js --noi-tu), ảnh cuối = Chill đứng nhìn về 1 phía (GPT vẽ, KHÔNG vẽ tia) — câu lệnh chỉ nói tia bắn về phía nó.
# Ra out/fin2-1fg/1f-moi/1F.vi.txt + 1F.en.txt + kh_f2-1f_v2.json (đưa Lab: studio.js kehoach f2-1f).
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '1f-moi'); os.makedirs(D, exist_ok=True)
GIAY, MAX = 10, 4700   # --noi-tu tự thêm câu nối vào đầu → chừa chỗ dưới 5000

EN = f"""[GLOBAL VISUAL DIRECTION]
@image_1 is the first frame and @image_2 is the last frame: follow their exact art style and characters. {GIAY}-second 2D hand-drawn Japanese TV action anime, hard cuts, overwhelming and destructive, 16:9. Bold black ink outlines, flat two-tone cel shading, big solid black masses, few lines on bodies, flat inked effects, smear frames and speed lines, sakuga timing. Palette: blood-red sky, black clouds, dark purple ruins, black and white; the beam is the only bright colour.
LIGHT: the white-lavender glare of the energy and the beam lights every shot from the monster's side.
MOTION & CAMERA: weighty, anticipation before the shot, recoil and follow-through after, hit-stop and handheld shake on impact, debris falls with gravity, dust bursts everywhere; real-time speed. The camera is always moving. No morphing, same character design in every shot.
MAP: the monster stands far NORTH at the end of a long straight ruined avenue and fires SOUTH down the avenue toward the chained dog. Side views: north = screen-left.

[CHARACTER LOCK] (copy exactly from the two images, never redesign, same design in every shot)
- THE BLACK MONSTER: a mountain-sized flat pitch-black silhouette, taller than the clouds, broad round shoulders, two pointed ears, NO eyes, two white jagged grins stacked one above the other, a thin blood-red rim; its five thick legs reach down to the ground like the fingers of a giant hand. Always gigantic: ruined buildings reach only its ankles. Never shown in side profile like an animal.
- THE CHAINED DOG: orange-tan head, long blunt snout, big black nose tip, two tall upright ears, angry frown, light grey knit sweater, pale blue rolled-up jeans, red and white sneakers, tall slim body; iron chains wrap him and pull both arms out to the sides. Chained in place.
Only these two characters.
SETTING: one long straight ruined avenue with white centre dashes, broken purple buildings on both sides, cracked asphalt, rubble.
THE BEAM: pure white core, very pale cool lavender inside, black ink streaks, blood-red only as a thin outer edge, as wide as a city block. No magenta, no pink, no blue.

[TIMESTAMPED CHOREOGRAPHY]
0.0–1.5s: exactly @image_1, close on the monster's face, then everything moves: its huge black body heaves and leans forward over the city, the black clouds behind it start to spiral, pieces of rubble lift off the ground and are sucked toward the point of light between its two grins, which trembles and swells into a ball, purple-white sparks crawling over its body. CAMERA: push in and tilt down toward the light, slight shake.
1.5–3.0s: hard cut, worm's-eye from the street right below it, front three-quarter, its gigantic body filling the frame and rising into the clouds, a ruined building in the foreground reaching only its ankle. ACTION: it lowers its head toward the camera (anticipation) and FIRES: a colossal beam blasts out of its mouth over the camera and down the avenue, ring shockwaves burst around its mouth, its head jolts back from the recoil, the ground under its legs tears up. CAMERA: hit-stop on the shot, then hard shake.
3.0–5.5s: hard cut, high aerial side view over the avenue. ACTION: the head of the beam sweeps from left to right along the street; every building in its path peels apart and disintegrates, fire columns and concrete chunks flying outward, a shockwave ring cracking the ground. CAMERA: tracks alongside the beam, strong shake.
5.5–7.5s: hard cut, camera lying on the asphalt looking north up the avenue. ACTION: the far end of the avenue blazes white and the glare rushes closer; rubble lifts off the road and slides toward the camera in the pressure wind, the white centre dashes leading into the light. CAMERA: slow push north, shake growing.
7.5–10.0s: hard cut, extreme close-up of the chained dog's face, three-quarter profile, dutch angle. ACTION: the light and the roar are coming for HIM: he snaps his head to the left toward the glare, his pupil shrinks to a dot with the light reflected in it, ears blown back, gritted teeth, a sweat drop, the left half of his face burning white while the right half falls into dark shadow, debris streaking past. The beam itself stays out of frame. Ends exactly as @image_2. CAMERA: slow push in.

[SOUND & EXCLUSION]
SOUND: a high trembling whine of charging energy 0–1.5s; a colossal blast with heavy bass at 1.6s; the beam's roar continuous after; buildings crumbling and explosions 3–5.5s; howling pressure wind and rattling rubble 5.5–7.5s; chains clanking and the roar growing louder at 8s. Sound effects only. No music, no voice, no dialogue.
EXCLUDE: no 3D, no photoreal texture, no text, no subtitles, no extra characters, no face change.
"""

VI = f"""[ĐỊNH HƯỚNG HÌNH ẢNH]
@image_1 là khung đầu, @image_2 là khung cuối: theo đúng nét vẽ và nhân vật trong 2 ảnh. Anime hành động 2D vẽ tay kiểu TV Nhật {GIAY} giây, có cắt cảnh, áp đảo và huỷ diệt, 16:9. Viền mực đen đậm, tô phẳng bóng 2 tông, mảng đen lớn, ít nét trên thân, hiệu ứng mảng phẳng có viền mực, khung nhoè + vạch tốc độ, nhịp sakuga. Bảng màu: trời đỏ máu, mây đen, phế tích tím sẫm, đen và trắng; tia là màu sáng duy nhất.
ÁNH SÁNG: ánh trắng tím nhạt của năng lượng và tia rọi mọi cảnh từ phía con quái.
CHUYỂN ĐỘNG & MÁY: có sức nặng, lấy đà trước cú bắn, giật lùi + đà theo sau, khựng + rung tay lúc chạm, mảnh vỡ rơi theo trọng lực, bụi bung khắp nơi; tốc độ thật. Máy luôn chuyển động. Không biến dạng, nhân vật giữ nguyên tạo hình mọi cảnh.
BẢN ĐỒ: con quái đứng xa phía BẮC cuối một đại lộ dài thẳng đổ nát, bắn về phía NAM dọc đại lộ về phía chú chó bị xích. Cảnh ngang: bắc = bên trái.

[KHOÁ NHÂN VẬT] (chép đúng 2 ảnh, không vẽ lại, giữ nguyên tạo hình mọi cảnh)
- CON QUÁI ĐEN: khối bóng đen tuyền phẳng to như núi, cao hơn mây, vai tròn rộng, hai tai nhọn, KHÔNG có mắt, hai hàm răng trắng lởm chởm xếp chồng trên dưới, viền đỏ máu mảnh; năm chân to chạm đất như ngón tay của một bàn tay khổng lồ. Luôn khổng lồ: nhà đổ nát chỉ tới mắt cá. Không bao giờ quay ngang kiểu con thú.
- CHÚ CHÓ BỊ XÍCH: đầu cam vàng, mõm dài tù, chóp mũi đen to, hai tai dựng cao, mặt cau có, áo len xám nhạt, jean xanh nhạt xắn gấu, giày đỏ trắng, dáng cao gầy; xích sắt quấn người kéo dang hai tay. Bị xích đứng yên.
Chỉ 2 nhân vật này.
BỐI CẢNH: đại lộ dài thẳng đổ nát, vạch giữa trắng, nhà tím vỡ hai bên, mặt đường nứt, gạch đá.
TIA: lõi trắng tinh, trong tím oải hương lạnh rất nhạt, vệt mực đen, đỏ máu CHỈ là viền mảnh ngoài cùng, rộng cả dãy phố. Không hồng sen, không hồng, không xanh.

[KỊCH BẢN THEO GIÂY]
0.0–1.5s: đúng @image_1, cận mặt con quái, rồi mọi thứ chuyển động: thân đen khổng lồ phập phồng, chồm tới trên thành phố, mây đen phía sau bắt đầu xoáy, gạch đá bị nhấc khỏi mặt đất và hút về điểm sáng giữa hai hàm răng; điểm sáng run lên, phình thành quả cầu, tia lửa trắng tím bò khắp thân. MÁY: đẩy vào + chúi xuống điểm sáng, rung nhẹ.
1.5–3.0s: cắt, góc ngước từ mặt đường ngay dưới chân nó, chéo 3/4 trước, thân khổng lồ chiếm kín khung và vươn vào mây, toà nhà đổ nát ở tiền cảnh chỉ tới mắt cá nó. HÀNH ĐỘNG: nó cúi đầu về phía máy (lấy đà) rồi BẮN: cột tia khổng lồ phụt khỏi miệng, vượt qua đầu máy lao dọc đại lộ, vòng xung kích nổ quanh miệng, đầu giật ngược vì lực giật, đất dưới chân bị xới tung. MÁY: khựng lúc bắn, rồi rung mạnh.
3.0–5.5s: cắt, trên cao nhìn ngang dọc đại lộ. HÀNH ĐỘNG: đầu tia quét từ trái sang phải dọc phố; mọi toà nhà trên đường đi bong ra, tan vụn, cột lửa + mảng bê tông văng ra, vòng xung kích làm nứt mặt đất. MÁY: chạy song song với tia, rung mạnh.
5.5–7.5s: cắt, máy nằm sát mặt đường nhìn về bắc dọc đại lộ. HÀNH ĐỘNG: cuối đại lộ rực trắng, ánh sáng lao gần lại; gạch đá bị gió áp suất nhấc khỏi mặt đường trượt về phía máy, vạch giữa trắng dẫn vào vùng sáng. MÁY: đẩy chậm về bắc, rung tăng dần.
7.5–10.0s: cắt, cực cận mặt chú chó bị xích, nghiêng 3/4, máy nghiêng. HÀNH ĐỘNG: ánh sáng và tiếng gầm đang lao về phía NÓ: nó quay phắt đầu sang trái về phía vùng sáng, con ngươi co thành chấm, phản chiếu ánh sáng, tai bị thổi ngược, nghiến răng, một giọt mồ hôi, nửa trái mặt cháy trắng còn nửa phải chìm vào bóng tối, mảnh vỡ lướt qua. KHÔNG thấy thân tia trong khung. Kết đúng @image_2. MÁY: đẩy chậm vào.

[TIẾNG & LOẠI TRỪ]
TIẾNG: tiếng rít run cao của năng lượng tụ 0–1.5s; cú bắn khổng lồ trầm nặng ở 1.6s; tiếng tia gầm liên tục sau đó; nhà sập + nổ 3–5.5s; gió áp suất rít + gạch đá lách cách 5.5–7.5s; xích loảng xoảng + tiếng gầm to dần ở 8s. Chỉ tiếng hiệu ứng. Không nhạc, không giọng, không thoại.
LOẠI TRỪ: không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt.
"""
print('EN', len(EN), 'ký tự · VI', len(VI))
assert len(EN) <= MAX, f'quá dài {len(EN)}'
open(f'{D}/1F.en.txt', 'w', encoding='utf-8').write(EN)
open(f'{D}/1F.vi.txt', 'w', encoding='utf-8').write(VI)
kh = [{'so': '1F-1', 'ten': 'Friend nén năng lượng (giữ clip cũ)', 'giay': 3, 'nhip': 'nhịp 12 hình/giây (on 2s)', 'keys': [], 'video': 'clip-01',
       'model': 'Kling 4.5 · nháp 480p', 'usd': 0.15, 'cau': 'Clip cũ anh giữ lại. Khung cuối của nó làm ảnh đầu cho 1F-2.', 'cau_en': '', 'tt': 'xong'},
      {'so': '1F-2', 'ten': 'Bắn tia liền 1 clip: bắn → quét phố → lao về phía Chill', 'giay': GIAY, 'nhip': 'nhịp 24 hình/giây', 'keys': ['dau-1f2', 'cuoi-1f2'], 'video': 'clip-1f2',
       'model': 'Kling 4.5 · nháp 480p · ảnh đầu + ảnh cuối', 'usd': round(GIAY * 0.049, 2), 'cau': VI, 'cau_en': EN, 'tt': 'cho',
       'ghi': 'Ảnh đầu = khung cuối clip 1F-1 (máy tự lấy khung nét + phóng). Ảnh cuối = Chill bị xích đứng nhìn về bên trái (phía quái), KHÔNG vẽ tia — câu lệnh chỉ nói tia lao về phía nó (anh 18/12 tối). 2 nhân vật: Friend + Chill.'}]
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-1f_v2.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
