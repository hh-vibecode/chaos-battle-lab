# Cảnh 3B "Bông hoa của Flower Cat" — anh 18/12 tối bỏ bản dựng code ("nhìn code chán lắm") → 2 clip HappyWan LƯỢT FREE (480p, 10s, web fal Generate),
# ảnh đầu = khung của bản code (Chill ảnh gốc, Depressed anime bị thương). Dựng xong hạ nhịp on 2s / on 3s (anh: "1/2 1/3" = fps).
#   3B-A  Chill giơ tay → Flower Cat hiện trên trời → đoá hoa rơi vào lòng bàn tay (10s)
#   3B-B  Chill cúi thả hoa lên trán Depressed → hoa tan vào trán → mắt mở bừng → trắng xoá (10s, nối 3C)
import json, os, sys, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '3b'); CANH = 'f2-3b'

GLOBAL = ("[GLOBAL VISUAL DIRECTION]\n@image_1 is the first frame: keep its exact characters, art style and setting. 10-second 2D hand-drawn Japanese TV anime, quiet emotional story scene, hard cuts, 16:9. "
          "Flat cel colours, bold black ink outlines, two-tone shading, dark red dusk sky over a ruined grey city, cracked grey-purple ground. The only bright accents: soft PINK flower light and the cat's PURPLE eyes.\n"
          "MOTION & CAMERA: gentle, weighty, unhurried motion; petals drift with gravity and wind. No morphing, same designs in every shot.\n"
          "MAP: the injured cat lies on his back on the LEFT, head toward the right; the dog-headed man stands on the RIGHT facing left toward him; the sky is above both.\n\n")
DOG = ("- THE DOG-HEADED MAN: a flat cartoon man with an orange-tan dog head, long blunt snout with a big black nose, two tall upright ears, calm half-lidded eyes and a small relaxed smile, "
       "light grey knit sweater, pale blue rolled-up jeans, brown-red sneakers, one hand in his pocket. Calm, gentle, never angry.")
CAT = ("- THE CAT: an orange-brown tabby cat drawn in anime cel style, lying flat on his back, exhausted and lightly injured (small red scratches on cheek and forehead, a bruise under one eye, "
       "a thin line of blood at the mouth), half-open PURPLE eyes with ringed pupils, black high-collared cloak with red lining and red clouds, torn at the hem. Same face in every close-up.")
FLOWERCAT = ("- THE SKY CAT: a huge, gentle, translucent cat face glowing softly among the clouds, white-cream fur, a big PINK flower on top of its head, kind closed-eye smile. "
             "It never comes down, it only appears in the sky.")
SND_END = "Sound effects only. No background music, no music, no voice, no dialogue, no singing.\nEXCLUDE: no 3D, no photoreal texture, no text, no subtitles, no extra characters, no face change, the man never flies or jumps."

PH = {}
PH['3B-A'] = dict(ten='Chill giơ tay gọi → Flower Cat hiện trên trời → đoá hoa rơi vào lòng bàn tay', dau='dau-3b-a', lock=[DOG, CAT, FLOWERCAT],
  beats="""0.0–2.5s: exactly @image_1, instantly moving: the dog-headed man calmly takes one hand out of his pocket and raises it straight up, open palm facing the sky; a thin soft pink-white light column rises from his palm into the clouds. CAMERA: slow push in.
2.5–5.0s: hard cut, low angle looking up at the dark red sky: the clouds slowly part in a soft glowing circle and the huge gentle sky cat with the pink flower on its head fades in, smiling. CAMERA: slow tilt up.
5.0–7.0s: hard cut, close on the sky cat's head: the pink flower glows brighter and a single pink blossom gently detaches and starts falling, trailing a few petals. CAMERA: still.
7.0–10.0s: hard cut, low-angle medium shot of the dog-headed man with his open palm raised: the blossom floats down swaying and lands softly in his palm with a small sparkle; he lowers his eyes to look at it calmly. CAMERA: still, hold.""",
  snd="SOUND: soft magical shimmer as the light rises 0.5s; a gentle airy chime as the sky opens 2.5s; a soft glassy twinkle as the blossom detaches 5s; a tiny sparkle as it lands in the palm 9s.",
  vi="""0.0–2.5s: đúng @image_1, chuyển động ngay: Chill rút 1 tay khỏi túi, giơ thẳng lên, lòng bàn tay ngửa lên trời; cột sáng hồng trắng mảnh từ lòng bàn tay lên mây. MÁY: đẩy chậm vào.
2.5–5.0s: cắt, góc thấp nhìn lên trời đỏ: mây mở ra thành vòng sáng, gương mặt Flower Cat khổng lồ dịu dàng có bông hoa hồng trên đầu hiện dần, mỉm cười. MÁY: ngước chậm lên.
5.0–7.0s: cắt, cận đầu Flower Cat: bông hoa sáng lên, 1 đoá hồng tách ra rơi xuống, kéo theo vài cánh. MÁY: đứng.
7.0–10.0s: cắt, góc thấp trung cảnh Chill tay vẫn ngửa: đoá hoa chao xuống, đáp nhẹ vào lòng bàn tay, loé nhỏ; Chill hạ mắt nhìn hoa, bình thản. MÁY: đứng, giữ.""",
  vi_tieng="TIẾNG: lấp lánh nhẹ khi cột sáng lên 0.5s; chuông gió khi trời mở 2.5s; tiếng leng keng thuỷ tinh khi hoa tách 5s; loé nhỏ khi hoa đáp vào tay 9s.")
PH['3B-B'] = dict(ten='Chill cúi thả hoa lên trán Depressed → hoa tan vào trán → mắt mở bừng → trắng xoá (nối 3C)', dau='dau-3b-b', lock=[DOG, CAT],
  beats="""0.0–3.0s: exactly @image_1, instantly moving: the dog-headed man, bending over, opens his fingers and lets the glowing pink blossom go; it drifts down swaying and settles gently on the lying cat's forehead with a soft glow. CAMERA: slow push in toward the cat.
3.0–5.5s: hard cut, top-down close-up of the cat's injured face lying on the cracked ground, eyes half-open and dull, the blossom on his forehead: the blossom slowly dissolves into soft golden light that flows INTO his forehead. CAMERA: very slow push in.
5.5–7.0s: hard cut, extreme close-up of his face: his purple ringed eyes SNAP WIDE OPEN in shock, a one-frame white flash, black manga focus lines burst around the frame. CAMERA: sharp jolt in and shake.
7.0–10.0s: same close-up: thin glowing light veins spread from his forehead across his face, the camera pushes fast into his wide purple eyes and everything bursts into pure white. CAMERA: fast push in to white.""",
  snd="SOUND: a soft whoosh as the blossom drifts down 0.5s and a gentle chime when it settles 2.5s; a warm humming shimmer as the light flows in 3s, rising; a sharp impact sting as the eyes snap open 5.5s, then a single heavy heartbeat; a rising airy swell into the white 7s.",
  vi="""0.0–3.0s: đúng @image_1, chuyển động ngay: Chill đang cúi người mở ngón tay thả đoá hoa hồng sáng; hoa chao xuống, đáp nhẹ lên TRÁN con mèo đang nằm, sáng dịu. MÁY: đẩy chậm về phía mèo.
3.0–5.5s: cắt, cận từ trên xuống mặt mèo bị thương nằm trên đất nứt, mắt lim dim vô hồn, hoa trên trán: hoa tan dần thành ánh sáng vàng ấm chảy VÀO trán. MÁY: đẩy rất chậm.
5.5–7.0s: cắt, siêu cận mặt: mắt tím Rinnegan MỞ BỪNG kinh ngạc, loé trắng 1 khung, vạch tập trung đen kiểu manga bung quanh khung. MÁY: giật mạnh vào + rung.
7.0–10.0s: cùng cận: vân sáng mảnh toả từ trán ra khắp mặt, máy lao nhanh vào đôi mắt tím, tất cả bùng thành TRẮNG xoá (nối 3C). MÁY: lao nhanh vào tới trắng.""",
  vi_tieng="TIẾNG: vút nhẹ khi hoa rơi 0.5s, chuông nhẹ khi hoa đáp 2.5s; ngân ấm dâng dần khi ánh sáng chảy vào 3s; tiếng khựng chói khi mắt mở 5.5s rồi 1 nhịp tim nặng; tiếng dâng lên vào trắng 7s.")

VI_DAU = ("[ĐỊNH HƯỚNG HÌNH ẢNH] @image_1 là khung đầu, giữ đúng nhân vật, nét, bối cảnh. Anime 2D vẽ tay kiểu TV Nhật, cảnh kể chuyện lắng đọng, cắt cảnh, 16:9. Tô phẳng, viền mực đậm, bóng 2 tông, "
          "trời chạng vạng đỏ sẫm trên thành phố đổ nát xám, đất nứt xám tím. Điểm nhấn sáng duy nhất: ánh HỒNG của hoa và mắt TÍM của mèo.\nCHUYỂN ĐỘNG & MÁY: chậm, có trọng lượng; cánh hoa rơi theo trọng lực và gió. Không biến dạng.\n"
          "BẢN ĐỒ: mèo nằm ngửa bên TRÁI, đầu hướng sang phải; Chill đứng bên PHẢI quay sang trái về phía mèo; trời ở trên.\n\n[KHOÁ NHÂN VẬT]\n"
          "- CHILL: người đầu chó hoạt hình phẳng, đầu cam vàng, mõm dài tù mũi đen to, 2 tai dựng, mắt lim dim, cười nhẹ, áo len xám nhạt, jean xanh nhạt xắn gấu, giày nâu đỏ, 1 tay đút túi. Bình thản, không bao giờ giận.\n"
          "- DEPRESSED: mèo mướp cam nâu nét anime, nằm ngửa, kiệt sức, bị thương nhẹ (xước má + trán, bầm dưới 1 mắt, vệt máu khoé miệng), mắt tím Rinnegan hé, áo choàng đen cổ cao lót đỏ mây đỏ, rách gấu.\n")
VI_FC = "- FLOWER CAT: gương mặt mèo khổng lồ dịu dàng, trong mờ, phát sáng giữa mây, lông trắng kem, bông hoa HỒNG to trên đầu, mắt nhắm cười hiền. Chỉ hiện trên trời, không xuống đất.\n"
VI_END = "Chỉ tiếng hiệu ứng. Không nhạc nền, không nhạc, không giọng, không thoại, không hát.\nLOẠI TRỪ: không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt, Chill không bay / nhảy."

kh = []
for k, p in PH.items():
    en = GLOBAL + "[CHARACTER LOCK] (copy exactly from @image_1, never redesign)\n" + "\n".join(p['lock']) + "\n\n[TIMESTAMPED CHOREOGRAPHY]\n" + p['beats'] + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + " " + SND_END + "\n"
    vi = VI_DAU + (VI_FC if FLOWERCAT in p['lock'] else '') + "\n[KỊCH BẢN THEO GIÂY]\n" + p['vi'] + "\n\n[TIẾNG & LOẠI TRỪ]\n" + p['vi_tieng'] + " " + VI_END + "\n"
    print(k, len(en), 'ký tự')
    open(f'{D}/{k}.en.txt', 'w', encoding='utf-8').write(en); open(f'{D}/{k}.vi.txt', 'w', encoding='utf-8').write(vi)
    row = {'so': k, 'ten': p['ten'], 'giay': 10, 'nhip': 'dựng xong hạ on 2s (12 hình/s), đoạn chậm on 3s', 'keys': [p['dau']],
           'model': 'HappyWan · LƯỢT FREE · 480p · chỉ ảnh đầu', 'usd': 0, 'cau': vi, 'cau_en': en, 'tt': 'cho', 'ghi': 'Lượt free trên web fal (Generate), Claude bấm qua extension Chrome.'}
    if os.path.exists(f'{D}/{k}.mp4'): row['video'] = f'clip-{k.lower()}'
    kh.append(row)
KH = os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-3b.json')
json.dump(kh, open(KH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
NODE = [r'D:\Microsoft VS Code\Code.exe'] if os.name == 'nt' else ['node']
r = subprocess.run(NODE + ['lab/studio.js', 'kehoach', CANH, KH], cwd=os.path.join(ROOT, '..', 'meme-anime-lab'),
                   env={**os.environ, 'ELECTRON_RUN_AS_NODE': '1'}, capture_output=True, text=True, encoding='utf-8', errors='replace')
print('Lab:', (r.stdout + r.stderr).strip().splitlines()[-1:] or r.returncode)
