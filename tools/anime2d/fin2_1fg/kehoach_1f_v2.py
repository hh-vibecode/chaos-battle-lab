# Cảnh 1F làm lại (anh 18/12 tối): GIỮ clip 1F-1 (Friend nén năng lượng), phần bắn tia làm LIỀN 1 clip (chỉ 2 nhân vật: Friend + Chill).
# Ảnh đầu = khung cuối 1F-1 (kling.js --noi-tu), ảnh cuối = Chill đứng nhìn về 1 phía (GPT vẽ, KHÔNG vẽ tia) — câu lệnh chỉ nói tia bắn về phía nó.
# Ra out/fin2-1fg/1f-moi/1F.vi.txt + 1F.en.txt + kh_f2-1f_v2.json (đưa Lab: studio.js kehoach f2-1f).
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '1f-moi'); os.makedirs(D, exist_ok=True)
GIAY, MAX = 10, 4700   # --noi-tu tự thêm câu nối vào đầu → chừa chỗ dưới 5000

EN = f"""[GLOBAL VISUAL DIRECTION]
@image_1 is the first frame and @image_2 is the last frame: follow their exact art style and characters. {GIAY}-second 2D hand-drawn Japanese TV action anime, hard cuts, overwhelming and destructive, everything at high speed, 16:9. Bold black ink outlines, flat two-tone cel shading, big solid black masses, few lines on bodies, flat inked effects, smear frames and speed lines, sakuga timing. Palette: blood-red sky, black clouds, dark purple ruins, black and white; the beam is the only bright colour.
LIGHT: the white-lavender glare of the energy and the beam lights every shot from the monster's side.
MOTION & CAMERA: weighty, anticipation before the shot, recoil and follow-through after, hit-stop and handheld shake on impact, debris falls with gravity, dust bursts everywhere; real-time speed. The camera is always moving. No morphing, same character design in every shot.
MAP: the monster stands far NORTH at the end of a long straight ruined avenue and fires SOUTH down the avenue toward the chained dog. Side views: north = screen-left.

[CHARACTER LOCK] (copy exactly from the two images, never redesign, same design in every shot)
- THE BLACK MONSTER: a mountain-sized flat pitch-black silhouette, taller than the clouds, broad round shoulders, two pointed ears, NO eyes, two white jagged grins stacked one above the other, a thin blood-red rim; its five thick legs reach down to the ground like the fingers of a giant hand. Always gigantic: ruined buildings reach only its ankles. Never shown in side profile like an animal.
- THE CHAINED DOG: orange-tan head, long blunt snout, big black nose tip, two tall upright ears, angry frown, light grey knit sweater, pale blue rolled-up jeans, red and white sneakers, tall slim body; iron chains wrap him and pull both arms out to the sides. Chained in place.
Only these two characters.
SETTING: one long straight ruined avenue with white centre dashes, broken purple buildings on both sides, cracked asphalt, rubble.
THE BEAM: pure white core, pale cool lavender inside, black ink streaks, blood-red only as a thin outer edge, as wide as a city block. No magenta, no pink, no blue.

[TIMESTAMPED CHOREOGRAPHY]
0.0–1.0s: exactly @image_1, the energy is already charged: NO build-up. ACTION: instantly the ball of light explodes outward and it FIRES, its head jolting back from the recoil. CAMERA: hit-stop, violent shake.
1.0–2.5s: hard cut, low front three-quarter, its gigantic head and shoulders fill the left third. ACTION: the beam bursts out as a colossal HORIZONTAL cone filling the rest of the frame, ring shockwaves wrapping it, dust exploding under it, debris blown backward. CAMERA: hard shake.
2.5–3.5s: hard cut, high aerial view. ACTION: the beam's head rips across the whole frame in under half a second, speed lines and smear; buildings explode in its wake. CAMERA: whip pan after it.
3.5–4.5s: hard cut, street level. ACTION: the beam tears down the avenue past the camera at blinding speed, the buildings on both sides peel away in a blink. CAMERA: whip pan, shake.
4.5–5.5s: hard cut, low on the road looking north. ACTION: two dark colour masses squeeze in from both edges, the beam fires STRAIGHT AT THE CAMERA, pure white for three frames.
5.5–7.0s: hard cut, over the chained dog's shoulder, a chain link in the foreground. ACTION: the river of light rushes at him at blinding speed, filling the horizon, pressure wind blasting past. CAMERA: fast push forward.
7.0–8.0s: hard cut, close-up of the chains snapping taut and his sneakers sliding back on the asphalt. CAMERA: shake.
8.0–10.0s: hard cut, extreme close-up of his face, three-quarter, dutch angle. ACTION: he snaps his head left toward the glare, pupil shrinks to a dot, ears blown back, teeth gritted, sweat drop, left half of his face burning white. Ends exactly as @image_2. CAMERA: fast push in.

[SOUND & EXCLUSION]
SOUND: a colossal blast with heavy bass at 0s; the beam's roar continuous after; a fast tearing whoosh at 2.5s, buildings exploding; a deafening impact at 4.6s; howling wind 5.5s; chains snapping taut at 7s; the roar growing louder. Sound effects only. No music, no voice, no dialogue.
EXCLUDE: no 3D, no photoreal texture, no text, no subtitles, no extra characters, no face change.
"""

VI = f"""[ĐỊNH HƯỚNG HÌNH ẢNH]
@image_1 là khung đầu, @image_2 là khung cuối: theo đúng nét vẽ và nhân vật trong 2 ảnh. Anime hành động 2D vẽ tay kiểu TV Nhật {GIAY} giây, có cắt cảnh, áp đảo và huỷ diệt, mọi thứ tốc độ cao, 16:9. Viền mực đen đậm, tô phẳng bóng 2 tông, mảng đen lớn, ít nét trên thân, hiệu ứng mảng phẳng có viền mực, khung nhoè + vạch tốc độ, nhịp sakuga. Bảng màu: trời đỏ máu, mây đen, phế tích tím sẫm, đen và trắng; tia là màu sáng duy nhất.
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
0.0–1.0s: đúng @image_1, năng lượng ĐÃ tụ xong: KHÔNG tụ thêm. HÀNH ĐỘNG: lập tức quả cầu sáng bung ra và nó BẮN, đầu giật ngược vì lực giật. MÁY: khựng, rung dữ dội.
1.0–2.5s: cắt, góc thấp chéo 3/4 trước, đầu + vai khổng lồ chiếm 1/3 khung bên trái. HÀNH ĐỘNG: tia bung thành hình nón NẰM NGANG khổng lồ chiếm phần khung còn lại, vòng xung kích quấn quanh, bụi nổ tung bên dưới, mảnh vỡ bay ngược. MÁY: rung mạnh.
2.5–3.5s: cắt, trên cao nhìn xuống. HÀNH ĐỘNG: đầu tia xé ngang cả khung trong chưa tới nửa giây, vạch tốc độ + nhoè; nhà nổ tung phía sau. MÁY: lia vụt theo.
3.5–4.5s: cắt, ngang mặt đường. HÀNH ĐỘNG: tia xé dọc đại lộ lướt qua máy với tốc độ chói mắt, nhà hai bên bong ra trong chớp mắt. MÁY: lia vụt, rung.
4.5–5.5s: cắt, thấp trên mặt đường nhìn về bắc. HÀNH ĐỘNG: hai khối màu tối ép từ hai mép vào giữa, tia bắn THẲNG VÀO MÁY, trắng xoá 3 khung.
5.5–7.0s: cắt, qua vai chú chó bị xích, mắt xích ở tiền cảnh. HÀNH ĐỘNG: dòng sáng lao về phía nó với tốc độ chói mắt, phủ kín chân trời, gió áp suất quét qua. MÁY: đẩy nhanh tới.
7.0–8.0s: cắt, cận xích bật căng + đôi giày trượt lùi trên mặt đường. MÁY: rung.
8.0–10.0s: cắt, cực cận mặt nó, chéo 3/4, máy nghiêng. HÀNH ĐỘNG: quay phắt đầu sang trái về phía vùng sáng, con ngươi co thành chấm, tai bị thổi ngược, nghiến răng, giọt mồ hôi, nửa trái mặt cháy trắng. Kết đúng @image_2. MÁY: đẩy nhanh vào.

[TIẾNG & LOẠI TRỪ]
TIẾNG: cú bắn khổng lồ trầm nặng ở 0s; tiếng tia gầm liên tục sau đó; tiếng vút xé rất nhanh ở 2.5s, nhà nổ; cú nổ đinh tai ở 4.6s; gió rít ở 5.5s; xích bật căng ở 7s; tiếng gầm to dần. Chỉ tiếng hiệu ứng. Không nhạc, không giọng, không thoại.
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
