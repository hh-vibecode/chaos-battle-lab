# Cảnh 2C "Chaos áp đảo Depressed" (kịch bản: Depressed vừa giơ tay ra chiêu đã bị đấm gãy, 8–10 cú liên tiếp; Chud quăng xích cứu,
# bị Chaos nắm xích quật bay; Depressed bị nện dính chặt xuống đất). Làm như 1F-2 / 1G (note cach-lam-phim mục 3c):
# mỗi phần 1 clip Kling 4.5, ≤2 nhân vật, ảnh đầu GPT cinematic, KHÔNG ảnh cuối, 8 nhịp nhanh, tiếng hiệu ứng, không nhạc.
# Chất NỐI TIẾP 2B (anh đã duyệt): manga đen trắng xám, chỉ 2 màu nhấn TÍM (mắt + phép của mèo) và ĐỎ (mây trên áo choàng, vệt đỏ rơi như mưa).
#   (anh 18/12 đổi) C1 Chaos ↔ Depressed: đấm bay lên trời → dậm đất bật theo → combo siêu nhanh khắp nơi → đá bổ ngang người → rơi như sao băng vỡ cả vùng → nằm dưới hố thở dốc (10s)
#   C2  Chaos ↔ Chud: xích từ xa lao tới (máy bám xích) → Chaos nhạy bén quay lại chộp → giật Chud bay lên → quật đáp mạnh chỗ khác (8s)
#   Bỏ C3: cú nện xuống đất đã nằm trong C1.
# Ra out/fin2-1fg/2c/C*.en.txt / .vi.txt + out/fin2-1fg/kh_f2-2c.json (Lab: studio.js kehoach f2-2c).
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '2c'); os.makedirs(D, exist_ok=True)
MAX = 4700
XONG = set(a for a in sys.argv[1:])

def glob(giay, hai):
    return (f"[GLOBAL VISUAL DIRECTION]\n@image_1 is the first frame: follow its exact art style and characters. {giay}-second 2D hand-drawn Japanese TV anime fight, "
            "hard cuts, brutal one-sided beating, everything at high speed, NO build-up, 16:9. BLACK-AND-WHITE manga look exactly like @image_1: greyscale flat cel shading, "
            "bold black ink outlines, big solid black masses, pale grey sky with flat white cloud bands, few lines on bodies. The ONLY colours: glowing PURPLE "
            "(the cat's ringed eyes and his spells) and BLOOD-RED (red clouds on his cloak, thin red streaks falling like rain, red edges on impact flashes). Never add other colours.\n"
            "MOTION & CAMERA: real weight and inertia, every hit lands with a 2-frame freeze, a white starburst with a thin red edge and a camera shake; smears, speed lines, "
            "afterimages; debris and dust react to every hit. No morphing, same designs in every shot.\n"
            f"MAP: {hai} Side views keep this axis.\n\n")

BEAST = ("- THE BEAST: a huge black furry monster with TWO arms (both always visible), wild black mane flowing back with white ink highlights, long blunt dog snout, tall pointed ears, small glowing white eyes, "
         "a pale rope-like coil around his neck, torn white shirt shreds on his chest, massive muscles, black clawed hands, torn jeans, worn sneakers. "
         "Twice the cat's height. Silent and calm, a slight grin.")
CAT = ("- THE CAT: a grey striped tabby cat drawn in greyscale, half-closed tired eyes that glow PURPLE with ringed pupils, long black high-collared cloak with red clouds "
       "and a red seam, small paws. Same face in every close-up.")
CHUD = ("- THE MAN WITH THE CHAINS: a stocky adult man with exactly the face in @image_1, NOT a generic anime face: round chubby face, very thick heavy black eyebrows, small eyes, short neat dark hair, thin rectangular glasses, a furious frown, long black high-collared cloak with red clouds "
        "over a dark printed t-shirt, dark baggy trousers, sandals; two heavy iron chains shoot out from inside his wide cloak sleeves.")
SET = "SETTING: a ruined city street of smashed concrete buildings, rubble, dust, pale grey sky. Only these two characters."
EXC_SND = "Sound effects only. No background music, no music, no voice, no dialogue, no singing."
EXC = "EXCLUDE: no colour except purple and red, no 3D, no photoreal texture, no text, no subtitles, no speech bubbles, no extra characters, no face change."

PH = {}
PH['C1'] = dict(ten='Đấm bay lên trời → dậm đất bật theo → combo siêu nhanh khắp nơi → đá bổ ngang người → rơi như sao băng vỡ cả vùng → nằm dưới hố thở dốc', giay=10, dau='dau-c1',
  hai="the cat is WEST (screen-left), the beast is EAST (screen-right); in the sky the beast is always ABOVE or around the cat.",
  lock=[BEAST, CAT], beats="""0.0–1.0s: exactly @image_1, instantly moving: the beast's raised fist smashes down through the purple ring, then an uppercut under the cat's chin launches him straight up into the sky like a bullet; the ring shatters into purple shards, a dust shockwave ring. CAMERA: violent shake, fast tilt up.
1.0–2.0s: hard cut, wide very low angle. ACTION: the cat shoots up into the grey sky trailing dust; below, the beast stomps the ground, the street caves into a cracked crater and he launches upward after him in under half a second. CAMERA: still, then whip tilt up.
2.0–3.0s: hard cut, mid-air medium shot. ACTION: the beast is ALREADY beside the cat before he can react and drives an elbow into his stomach, black afterimage trail. CAMERA: shake.
3.0–4.5s: hard cut, mid-air, one continuous shot circling the cat. ACTION: the beast blinks around the cat in black afterimage blurs and strikes from every side, left, right, above, below, behind, a relentless flurry, each hit a white starburst with a thin red edge; the cat ragdolls helplessly, too slow to react, purple eyes wide. CAMERA: fast orbit.
4.5–5.5s: hard cut, extreme close-up of the cat's face, eyes rolling, mouth open; behind and ABOVE him the beast's dark silhouette rises against the sky, one leg lifted high. CAMERA: tiny zoom in.
5.5–6.5s: hard cut, side view in the sky. ACTION: a straight downward axe kick: the beast's heel slams down across the cat's whole torso; 2-frame black-white negative flash, red crack lines, the air bursts in a ring. CAMERA: violent shake.
6.5–8.0s: hard cut, wide from far below. ACTION: the cat falls like a meteor straight down at huge speed, a long burning white streak with a thin red edge and black smoke behind him, toward the ruined city. CAMERA: still, speed lines.
8.0–9.0s: hard cut, wide high angle. ACTION: impact: a whole district of ruins shatters outward in a giant ring, a dome of dust, debris flying at the camera, a huge crater left. CAMERA: violent shake.
9.0–10.0s: hard cut, high angle looking down into the smoking crater. ACTION: the cat lies on his back at the bottom of the crater, cloak torn, broken and exhausted, his chest heaving as he pants heavily, weak purple eyes half-open; dust drifts down. CAMERA: slow push in, hold.""",
  snd="SOUND: glass shatter + heavy uppercut at 0s; ground stomp + rock crack + launch whoosh at 1s; elbow body blow at 2s; rapid-fire heavy punch impacts at 3s; wind rush at 4.5s; huge kick impact + air burst at 5.5s; rising meteor roar at 6.5s; massive explosion + rumble at 8s; settling debris and heavy panting breaths at 9s.")
PH['C2'] = dict(ten='Xích từ xa lao tới → Chaos quay lại chộp → giật Chud bay lên → quật đáp mạnh chỗ khác', giay=8, dau='dau-c2',
  hai="the man with the chain is on a rooftop to the WEST (screen-left), the beast stands in the street to the EAST (screen-right) at the edge of a crater.",
  lock=[BEAST, CHUD], beats="""0.0–1.0s: exactly @image_1, instantly moving: the two iron chains shoot out of the man's sleeves and lash across the ruins toward the beast; the chains stay anchored inside his sleeves. CAMERA: fast push forward.
1.0–2.0s: hard cut. ACTION: the camera rides right behind the chain tips as they zoom low over the rubble straight at the beast's back, in under one second. CAMERA: fast tracking zoom.
2.0–3.0s: hard cut, close-up of the beast's head from behind. ACTION: one pointed ear twitches, his glowing white eye slides toward the sound. CAMERA: still.
3.0–4.0s: hard cut, medium shot. ACTION: he spins around and catches both chains in one clawed hand an instant before they hit, the chains snap tight, sparks. CAMERA: whip pan, freeze 2 frames on the catch.
4.0–5.0s: hard cut, close-up of the man on the rooftop. ACTION: the chains from his sleeves pull taut, his glasses glint, his chubby face goes pale, his feet slide on the edge as the chains jerk his arms forward. CAMERA: shake.
5.0–6.0s: hard cut, wide side view. ACTION: the beast yanks the chains once; the man is ripped off the rooftop by his sleeves and flies high into the air on the end of the chains, flailing, in under half a second. CAMERA: whip tilt up.
6.0–8.0s: hard cut, wide low angle. ACTION: the beast swings him in a huge arc over his head and slams him down hard in another spot far away; a massive impact, a column of dust and rubble, the ground cracks; the chains fall slack. CAMERA: follows the arc, violent shake, then hold.""",
  snd="SOUND: chain whipping through air at 0s; chain rattle rushing past at 1s; soft ear flick at 2s; sharp chain catch + clank at 3s; metal strain + feet scraping at 4s; violent chain yank + whoosh at 5s; heavy ground slam + concrete burst at 6s, chain dropping at 7s.")


# Bản tiếng Việt cho anh duyệt trên Lab (cùng nhịp với bản tiếng Anh gửi model).
VI_CHUNG = ("[ĐỊNH HƯỚNG HÌNH ẢNH] @image_1 là khung đầu, theo đúng nét và nhân vật. Anime 2D vẽ tay kiểu TV Nhật, cắt cảnh, trận đánh một chiều, tốc độ cao, "
            "không lấy đà, 16:9. Manga ĐEN TRẮNG như @image_1: tô xám phẳng, viền mực đậm, mảng đen lớn, trời xám nhạt mây trắng dải phẳng. Chỉ 2 màu: TÍM (mắt + phép "
            "của mèo) và ĐỎ (mây trên áo choàng, vệt đỏ rơi như mưa, viền đỏ mảnh ở loé va chạm).\nCHUYỂN ĐỘNG & MÁY: có sức nặng, quán tính; mỗi cú trúng khựng 2 khung "
            "+ loé trắng viền đỏ + rung máy; vệt nhoè, đường tốc độ, bóng mờ; bụi đá phản ứng theo từng cú. Không biến dạng, giữ nguyên tạo hình.\n")
VI_NV = {'BEAST': "- CHAOS (con thú): quái thú lông đen khổng lồ, LUÔN ĐỦ 2 TAY, bờm đen tung ngược có ánh trắng, mõm chó dài tù, tai nhọn cao, mắt trắng phát sáng, "
                  "vòng dây thừng nhạt quanh cổ, mảnh áo trắng rách trên ngực, cơ bắp cuồn cuộn, tay vuốt đen, jean rách, giày thể thao cũ. Cao gấp đôi mèo, lặng lẽ, nhếch mép.",
         'CAT': "- DEPRESSED (con mèo): mèo mướp xám tô xám, mắt lờ đờ phát sáng TÍM con ngươi vòng tròn, áo choàng đen cổ cao mây đỏ, đường may đỏ, tay nhỏ. Cận mặt giữ đúng mặt.",
         'CHUD': "- CHUD: người đàn ông đậm người, mặt ĐÚNG @image_1, không phải mặt anime chung chung: mặt tròn bầu, lông mày đen rất rậm, mắt nhỏ, tóc ngắn gọn, kính chữ nhật mảnh, cau có giận dữ; áo choàng đen cổ cao mây đỏ ngoài áo thun in hình, quần rộng tối, dép; 2 sợi xích sắt bắn ra từ 2 ống tay áo."}
VI_TIENG = "Chỉ tiếng hiệu ứng. Không nhạc nền, không nhạc, không giọng, không thoại, không hát.\nLOẠI TRỪ: không màu nào ngoài tím và đỏ, không 3D, không ảnh thật, không chữ, không phụ đề, không bong bóng thoại, không thêm nhân vật, không đổi mặt."
PH['C1']['vi_nv'] = ['BEAST', 'CAT']
PH['C1']['vi_map'] = "BẢN ĐỒ: mèo ở TÂY (bên trái), Chaos ở ĐÔNG (bên phải); trên trời Chaos luôn ở TRÊN hoặc vây quanh mèo."
PH['C1']['vi'] = """0.0–1.0s: đúng @image_1, chuyển động ngay: nắm đấm đang giơ của Chaos nện xuyên vòng tím, rồi cú móc dưới cằm hất mèo bay vút thẳng lên trời như viên đạn; vòng tím vỡ thành mảnh, sóng bụi toả vòng. MÁY: rung mạnh, lia lên nhanh.
1.0–2.0s: cắt, toàn cảnh góc rất thấp. Mèo vút lên trời kéo theo bụi; bên dưới Chaos dậm đất, mặt đường sụt thành hố nứt, bật lên đuổi theo trong chưa tới nửa giây. MÁY: đứng, rồi hất lên.
2.0–3.0s: cắt, trung cảnh trên không. Chaos ĐÃ ở cạnh mèo trước khi mèo kịp phản ứng, thúc chỏ vào bụng, vệt bóng đen. MÁY: rung.
3.0–4.5s: cắt, trên không, 1 cảnh liền xoay quanh mèo. Chaos chớp quanh mèo thành các vệt bóng đen, đánh dồn dập liên tục từ mọi hướng (trái, phải, trên, dưới, sau), mỗi cú loé trắng viền đỏ; mèo bị quăng quật như búp bê, không kịp phản ứng, mắt tím mở to. MÁY: xoay nhanh quanh.
4.5–5.5s: cắt, cận mặt mèo, mắt trợn, há miệng; sau lưng và PHÍA TRÊN, bóng đen của Chaos vọt lên trên nền trời, một chân giơ cao. MÁY: đẩy nhẹ vào.
5.5–6.5s: cắt, cảnh ngang trên trời. Cú đá bổ thẳng xuống: gót Chaos nện ngang cả thân mèo; loé âm bản đen trắng 2 khung, vết nứt đỏ, không khí nổ vòng. MÁY: rung mạnh.
6.5–8.0s: cắt, toàn cảnh từ rất xa bên dưới. Mèo rơi thẳng xuống như sao băng, vệt sáng trắng viền đỏ mảnh + khói đen phía sau, lao về thành phố đổ nát. MÁY: đứng, đường tốc độ.
8.0–9.0s: cắt, toàn cảnh góc cao. Va chạm: cả một vùng phế tích vỡ toác thành vòng tròn khổng lồ, vòm bụi, mảnh vỡ bay thẳng vào máy, để lại hố lớn. MÁY: rung mạnh.
9.0–10.0s: cắt, góc cao nhìn xuống hố đang bốc khói. Mèo nằm ngửa dưới đáy hố, áo choàng rách, tơi tả kiệt sức, ngực phập phồng thở dốc, mắt tím yếu ớt hé mở; bụi lắng xuống. MÁY: đẩy chậm vào, giữ."""
PH['C1']['vi_tieng'] = "TIẾNG: vỡ kính + cú móc nặng 0s; dậm đất + đá nứt + vút lên 1s; cú chỏ vào thân 2s; tràng cú đấm nặng dồn dập 3s; gió rít 4.5s; cú đá cực mạnh + nổ không khí 5.5s; tiếng gầm sao băng dâng lên 6.5s; nổ lớn + rền 8s; đá lắng + tiếng thở dốc nặng nề 9s."
PH['C2']['vi_nv'] = ['BEAST', 'CHUD']
PH['C2']['vi_map'] = "BẢN ĐỒ: Chud trên mái nhà phía TÂY (bên trái), Chaos đứng dưới phố phía ĐÔNG (bên phải) bên miệng hố."
PH['C2']['vi'] = """0.0–1.0s: đúng @image_1, chuyển động ngay: hai sợi xích sắt bắn ra từ 2 ống tay áo Chud, quất vút qua phế tích về phía Chaos; gốc xích nằm trong tay áo. MÁY: đẩy nhanh tới.
1.0–2.0s: cắt. Máy bám ngay sau 2 đầu xích khi chúng lao sát trên đống đổ nát, thẳng vào lưng Chaos, trong chưa tới 1 giây. MÁY: bám theo + zoom nhanh.
2.0–3.0s: cắt, cận đầu Chaos từ phía sau. Một tai nhọn giật khẽ, mắt trắng phát sáng liếc về phía tiếng động. MÁY: đứng.
3.0–4.0s: cắt, trung cảnh. Chaos xoay người chộp gọn cả 2 đầu xích bằng một tay vuốt ngay trước khi trúng, xích căng phựt, toé lửa. MÁY: lia vụt, khựng 2 khung lúc chộp.
4.0–5.0s: cắt, cận Chud trên mái nhà. Xích từ tay áo căng thẳng, kính loé sáng, khuôn mặt bầu tái đi, chân trượt trên mép mái khi xích giật hai tay về phía trước. MÁY: rung.
5.0–6.0s: cắt, toàn cảnh ngang. Chaos giật xích một cái; Chud bị lôi bật khỏi mái nhà theo 2 ống tay áo, bay vút lên trời ở đầu xích, chới với, trong chưa tới nửa giây. MÁY: hất lên.
6.0–8.0s: cắt, toàn cảnh góc thấp. Chaos quay Chud thành vòng cung lớn qua đầu rồi quật đáp mạnh xuống một chỗ khác ở xa; va chạm cực mạnh, cột bụi đá, mặt đất nứt; xích rơi chùng xuống. MÁY: theo vòng cung, rung mạnh, rồi giữ."""
PH['C2']['vi_tieng'] = "TIẾNG: xích quất gió 0s; xích rít lướt qua 1s; tai giật khẽ 2s; chộp xích + tiếng kim loại 3s; xích căng + chân trượt 4s; giật xích mạnh + vút 5s; quật xuống đất cực mạnh + bê tông vỡ 6s, xích rơi 7s."

kh = []
for k, p in PH.items():
    en = (glob(p['giay'], p['hai']) + "[CHARACTER LOCK] (copy exactly from @image_1, never redesign)\n" + "\n".join(p['lock']) + "\n" + SET + "\n\n"
          + "[TIMESTAMPED CHOREOGRAPHY]\n" + p['beats'] + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + " " + EXC_SND + "\n" + EXC + "\n")
    print(k, len(en))
    assert len(en) <= MAX, f'{k} quá dài {len(en)}'
    open(f'{D}/{k}.en.txt', 'w', encoding='utf-8').write(en)
    vi = (VI_CHUNG + p['vi_map'] + "\n\n[KHOÁ NHÂN VẬT] (chép đúng @image_1, không vẽ lại)\n" + "\n".join(VI_NV[x] for x in p['vi_nv'])
          + "\nBỐI CẢNH: phố đổ nát, nhà bê tông vỡ, đá vụn, bụi, trời xám nhạt. Chỉ 2 nhân vật này.\n\n[KỊCH BẢN THEO GIÂY]\n" + p['vi'] + "\n\n[TIẾNG & LOẠI TRỪ]\n" + p['vi_tieng'] + " " + VI_TIENG + "\n")
    open(f'{D}/{k}.vi.txt', 'w', encoding='utf-8').write(vi)
    row = {'so': f'2C-{k}', 'ten': p['ten'], 'giay': p['giay'], 'nhip': 'nhịp 24 hình/giây', 'keys': [p['dau']],
           'model': 'Kling 4.5 · nháp 480p · chỉ ảnh đầu', 'usd': round(p['giay'] * 0.049, 2), 'cau': vi, 'cau_en': en, 'tt': 'xong' if k in XONG else 'cho',
           'ghi': 'Nối tiếp 2B: manga đen trắng, chỉ tím + đỏ. ≤2 nhân vật. Không ảnh cuối, Kling tự diễn.'}
    if k in XONG or os.path.exists(f'{D}/{k}.mp4'): row['video'] = f'clip-{k.lower()}'
    kh.append(row)
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-2c.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# Tự đẩy kế hoạch (câu lệnh tiếng Việt + tiếng Anh) lên Lab mỗi lần chạy — anh 18/12: "sao cứ quên đẩy promt lên lab".
import subprocess
LAB = os.path.join(ROOT, '..', 'meme-anime-lab')
r = subprocess.run([r'D:\Microsoft VS Code\Code.exe', 'lab/studio.js', 'kehoach', 'f2-2c', os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-2c.json')],
                   cwd=LAB, env={**os.environ, 'ELECTRON_RUN_AS_NODE': '1'}, capture_output=True, text=True, encoding='utf-8', errors='replace')
print('Lab:', (r.stdout + r.stderr).strip().splitlines()[-1:] or r.returncode)
