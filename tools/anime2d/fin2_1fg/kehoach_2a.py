# Cảnh 2A "Nửa người vẫn mỉm cười" (anh 18/12: "2a trước đi, tan khói, thấy khung nó còn nửa người, mỉm cười rồi tan biến").
# Làm như 1F-2 / 1G (note cach-lam-phim mục 3c): 1 clip 10s Kling 4.5, ảnh đầu GPT (khói tan, người khổng lồ còn nửa người, qua vai chú chó),
# KHÔNG ảnh cuối (anh: ảnh đầu + mô tả, Kling tự diễn). Nhịp CHẬM (thẻ hau-1: sau cú phá giữ khung lặng nhìn hậu quả). Chỉ tiếng effect, không nhạc.
# Ra out/fin2-1fg/2a/2A.en.txt / .vi.txt + kh_f2-2a.json (Lab: studio.js kehoach f2-2a).
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '2a'); os.makedirs(D, exist_ok=True)
GIAY, MAX = 10, 4700

EN = f"""[GLOBAL VISUAL DIRECTION]
@image_1 is the first frame: follow its exact art style and characters. {GIAY}-second 2D hand-drawn Japanese TV anime, hard cuts, quiet, tragic and tender, slow and still after the destruction, 16:9. Bold black ink outlines, flat two-tone cel shading, big solid black masses, few lines on bodies, flat inked effects. Palette: blood-red sky, black clouds, dark purple ruins, grey ink skin, grey-white smoke; the only warm colour is the orange-red glow of the burning edges.
LIGHT: dim red light from the sky, the glowing ember edges of the giant's body as the only bright accent.
MOTION & CAMERA: slow and weighty; smoke drifts, ash flakes float on the wind with gravity; tiny slow camera moves, long held shots. No morphing, same character design in every shot.
MAP: the giant stands mid-avenue facing NORTH, his back to the camera; the chained dog stands just SOUTH of him, looking up at him. Side views: north = screen-left.

[CHARACTER LOCK] (copy exactly from @image_1, never redesign, same design in every shot)
- THE COLOSSUS: a giant man taller than the ruined buildings: grey ink skin, hugely swollen shoulders and chest, short dark swept-back hair, short dark beard, square jaw, calm eyes, dark grey jeans, black boots. ONLY HALF OF HIM REMAINS: his left side is burned away from the shoulder through the chest and waist, both forearms are gone, the left half of his head is gone; the burned edges glow orange-red like embers. Same damage in every shot, never whole again.
- THE CHAINED DOG: orange-tan head, long blunt snout, big black nose tip, two tall upright ears, light grey knit sweater, pale blue rolled-up jeans, red and white sneakers, tall slim body; iron chains pull both arms out to the sides. Chained in place, tiny next to the giant.
Only these two characters.
SETTING: one long straight ruined avenue, broken purple buildings reaching only the giant's knees, cracked asphalt, smoke and falling ash.

[TIMESTAMPED CHOREOGRAPHY]
0.0–2.0s: exactly @image_1. ACTION: the smoke slowly thins and drifts away, revealing more of the half-burned giant still standing; ember flakes peel off his burned edge. CAMERA: very slow push in over the dog's shoulder.
2.0–3.5s: hard cut, close-up of the burned edge across his chest and shoulder. ACTION: the edge glows like embers and crumbles into grey ash flakes carried away by the wind. CAMERA: still.
3.5–5.0s: hard cut, low angle from beside his remaining shoulder. ACTION: he slowly turns his head to look down over his shoulder toward the dog; the right half of his face is calm (short dark hair, short beard). CAMERA: slow tilt down.
5.0–6.0s: hard cut, close-up of the dog looking up, three-quarter view. ACTION: his eyes widen and tremble, ears slowly droop, ash flakes drifting past his face. CAMERA: still.
6.0–8.0s: hard cut, close-up of the giant's remaining half face, three-quarter, against the red sky. ACTION: he smiles warmly and gives one slow nod; the ember edge creeps across his cheek. CAMERA: slow push in.
8.0–10.0s: hard cut, wide low shot from behind the dog. ACTION: from the burned edge outward, the giant's whole body crumbles into grey ash and is carried away on the wind in a long stream past the dog, until nothing remains; the dog stands alone, chained, staring at the empty avenue. CAMERA: completely still, hold.

[SOUND & EXCLUSION]
SOUND: soft wind and settling dust at 0s; faint crackle of embers at 2s; a low rumble as he turns at 3.5s; a soft chain clink at 5s; near silence at 6s; a long gust of wind carrying the ash at 8s. Sound effects only. No background music, no music, no voice, no dialogue, no singing.
EXCLUDE: no 3D, no photoreal texture, no text, no subtitles, no extra characters, no face change, the giant never becomes whole again.
"""

VI = f"""[ĐỊNH HƯỚNG HÌNH ẢNH]
@image_1 là khung đầu: theo đúng nét vẽ và nhân vật trong ảnh. Anime 2D vẽ tay kiểu TV Nhật {GIAY} giây, có cắt cảnh, lặng, bi tráng và ấm áp, chậm và tĩnh sau cú huỷ diệt, 16:9. Viền mực đen đậm, tô phẳng bóng 2 tông, mảng đen lớn, ít nét trên thân, hiệu ứng mảng phẳng có viền mực. Bảng màu: trời đỏ máu, mây đen, phế tích tím sẫm, da xám vẽ mực, khói xám trắng; màu ấm duy nhất là ánh đỏ cam của mép đang cháy.
ÁNH SÁNG: ánh đỏ mờ từ trời, mép cháy rực như than hồng là điểm sáng duy nhất.
CHUYỂN ĐỘNG & MÁY: chậm, có sức nặng; khói trôi, tàn tro bay theo gió rơi theo trọng lực; máy chuyển động rất nhẹ, giữ cảnh lâu. Không biến dạng, nhân vật giữ nguyên tạo hình mọi cảnh.
BẢN ĐỒ: người khổng lồ đứng giữa đại lộ quay mặt về BẮC, lưng về máy; chú chó bị xích đứng ngay phía NAM, ngước nhìn anh. Cảnh ngang: bắc = bên trái.

[KHOÁ NHÂN VẬT] (chép đúng @image_1, không vẽ lại, giữ nguyên tạo hình mọi cảnh)
- NGƯỜI KHỔNG LỒ: cao hơn nhà đổ nát, da xám vẽ mực, vai + ngực phình cực to, tóc đen ngắn vuốt ngược, râu đen ngắn, hàm vuông, mắt bình thản, jean xám đậm, bốt đen. CHỈ CÒN NỬA NGƯỜI: nửa trái cháy mất từ vai xuống ngực tới eo, hai cẳng tay mất, nửa trái đầu mất; mép cháy rực đỏ cam như than hồng. Mọi cảnh giữ đúng vết cháy đó, không bao giờ lành lại.
- CHÚ CHÓ BỊ XÍCH: đầu cam vàng, mõm dài tù, chóp mũi đen to, hai tai dựng cao, áo len xám nhạt, jean xanh nhạt xắn gấu, giày đỏ trắng, dáng cao gầy; xích kéo dang hai tay. Bị xích đứng yên, bé xíu cạnh người khổng lồ.
Chỉ 2 nhân vật này.
BỐI CẢNH: đại lộ dài thẳng đổ nát, nhà tím vỡ chỉ tới đầu gối người khổng lồ, mặt đường nứt, khói và tro rơi.

[KỊCH BẢN THEO GIÂY]
0.0–2.0s: đúng @image_1. HÀNH ĐỘNG: khói tan dần trôi đi, lộ thêm người khổng lồ cháy mất nửa người vẫn đứng; tàn lửa bong khỏi mép cháy. MÁY: đẩy rất chậm qua vai chú chó.
2.0–3.5s: cắt, cận mép cháy ngang ngực và vai. HÀNH ĐỘNG: mép cháy rực như than hồng, vỡ vụn thành tro xám bị gió cuốn đi. MÁY: đứng yên.
3.5–5.0s: cắt, góc thấp cạnh bên vai còn lại. HÀNH ĐỘNG: anh chậm rãi quay đầu nhìn xuống qua vai về phía chú chó; nửa phải khuôn mặt bình thản (tóc đen ngắn, râu ngắn). MÁY: lia chậm xuống.
5.0–6.0s: cắt, cận chú chó ngước nhìn, chéo 3/4. HÀNH ĐỘNG: mắt mở to run run, tai cụp dần, tàn tro trôi qua mặt. MÁY: đứng yên.
6.0–8.0s: cắt, cận nửa khuôn mặt còn lại của người khổng lồ, chéo 3/4, nền trời đỏ. HÀNH ĐỘNG: anh mỉm cười ấm áp, gật đầu chậm một cái; mép than hồng lan dần qua má. MÁY: đẩy chậm vào.
8.0–10.0s: cắt, toàn cảnh thấp sau lưng chú chó. HÀNH ĐỘNG: từ mép cháy lan ra, cả người khổng lồ vỡ thành tro xám, bị gió cuốn thành dải dài bay qua chú chó, tới khi không còn gì; chú chó đứng một mình, bị xích, nhìn trân trối đại lộ trống. MÁY: đứng yên hẳn, giữ.

[TIẾNG & LOẠI TRỪ]
TIẾNG: gió nhẹ + bụi lắng ở 0s; tàn lửa lách tách khẽ ở 2s; tiếng rền trầm khi anh quay đầu ở 3.5s; xích khẽ kêu ở 5s; gần như im lặng ở 6s; một cơn gió dài cuốn tro ở 8s. Chỉ tiếng hiệu ứng. Không nhạc nền, không nhạc, không giọng, không thoại, không hát.
LOẠI TRỪ: không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt, người khổng lồ không bao giờ lành lại.
"""
print('EN', len(EN), '· VI', len(VI))
assert len(EN) <= MAX, f'quá dài {len(EN)}'
open(f'{D}/2A.en.txt', 'w', encoding='utf-8').write(EN)
open(f'{D}/2A.vi.txt', 'w', encoding='utf-8').write(VI)
kh = [{'so': '2A', 'ten': 'Khói tan → còn nửa người → quay lại mỉm cười, gật đầu → tan thành tro', 'giay': GIAY, 'nhip': 'nhịp 24 hình/giây', 'keys': ['dau-2a'],
       'model': 'Kling 4.5 · nháp 480p · chỉ ảnh đầu', 'usd': round(GIAY * 0.049, 2), 'cau': VI, 'cau_en': EN, 'tt': 'cho',
       'ghi': 'Anh 18/12: "2a trước đi, tan khói, thấy khung nó còn nửa người, mỉm cười rồi tan biến". Ảnh đầu GPT (qua vai chú chó, khói tan, người khổng lồ cháy mất nửa trái, đúng chất 1G), KHÔNG ảnh cuối. Nhịp chậm (thẻ hau-1). 2 nhân vật.'}]
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-2a.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
