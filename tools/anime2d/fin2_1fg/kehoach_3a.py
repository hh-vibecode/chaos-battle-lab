# Cảnh 3A "Cú đấm cuối" (kịch bản fin2-ket.md 3.1–3.4: Chaos gồng cú kết liễu, mọi tiếng tắt, nắm đấm rơi rất chậm → [flashback ảnh cũ Ep 0–1
# chèn lúc dựng, không phải Kling] → trắng xoá → nổ lan tới chân trời → khói tan: nắm đấm cắm NGAY CẠNH đầu Depressed, nửa mặt đất bên kia sập thành vực).
# Làm như 2C: mỗi phần 1 clip Kling 4.5, ≤2 nhân vật, ảnh đầu GPT, không ảnh cuối, KHÔNG ghi số đòn, mắt Chaos luôn TRẮNG, chỉ tiếng effect.
# Chất nối tiếp 2B / 2C: manga đen trắng, chỉ TÍM (mắt mèo) + ĐỎ (mây áo choàng, vệt đỏ, sét đỏ trong aura).
#   3A1  gồng → nắm đấm rơi chậm → trắng xoá → nổ lan tới chân trời (10s)
#   3A2  khói tan nhìn thẳng từ trên: nắm đấm cắm cạnh đầu mèo → trễ 1 nhịp nửa bên kia sập thành vực (6s)
import json, os, sys, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '3a'); os.makedirs(D, exist_ok=True)
MAX, CANH = 4700, 'f2-3a'

def glob(giay, hai, mood):
    return (f"[GLOBAL VISUAL DIRECTION]\n@image_1 is the first frame: follow its exact art style and characters. {giay}-second 2D hand-drawn Japanese TV anime, hard cuts, {mood}, 16:9. "
            "BLACK-AND-WHITE manga look exactly like @image_1: greyscale flat cel shading, bold black ink outlines, big solid black masses, pale grey sky, few lines on bodies. "
            "The ONLY colours: glowing PURPLE only in the cat's ringed eyes, and BLOOD-RED (red clouds on his cloak, thin red streaks falling like rain, thin red lightning in the black aura). "
            "Never add other colours. The beast's eyes are always plain glowing WHITE, never purple.\n"
            "MOTION & CAMERA: real weight, gravity and inertia; dust, pebbles and debris react to the force. No morphing, same designs in every shot.\n"
            f"MAP: {hai}\n\n")

BEAST = ("- THE BEAST: a huge black furry monster with TWO arms (both always visible), wild black mane with white ink highlights, long blunt dog snout, tall pointed ears, "
         "small glowing WHITE eyes, a pale rope-like coil around his neck, torn white shirt shreds on his chest, massive muscles, black clawed hands, torn jeans, worn sneakers.")
CAT = ("- THE CAT: a grey striped tabby cat drawn in greyscale, battered and exhausted, half-open eyes that glow PURPLE with ringed pupils, torn long black high-collared cloak "
       "with red clouds. Same face in every close-up.")
SET = "SETTING: the bottom and rim of a huge crater in a ruined city, rubble, dust, pale grey sky. Only these two characters."
EXC_SND = "Sound effects only. No background music, no music, no voice, no dialogue, no singing."
EXC = "EXCLUDE: no colour except purple and red, no 3D, no photoreal texture, no text, no subtitles, no speech bubbles, no extra characters, no face change."

VI_CHUNG = ("[ĐỊNH HƯỚNG HÌNH ẢNH] @image_1 là khung đầu, theo đúng nét và nhân vật. Anime 2D vẽ tay kiểu TV Nhật, cắt cảnh, 16:9. Manga ĐEN TRẮNG như @image_1: tô xám phẳng, "
            "viền mực đậm, mảng đen lớn, trời xám nhạt, ít nét trên thân. Chỉ 2 màu: TÍM (chỉ ở mắt mèo) và ĐỎ (mây áo choàng, vệt đỏ rơi, sét đỏ mảnh trong aura đen). "
            "Mắt Chaos luôn TRẮNG, không bao giờ tím.\nCHUYỂN ĐỘNG & MÁY: có sức nặng, trọng lực, quán tính; bụi, sỏi, mảnh vỡ phản ứng theo lực. Không biến dạng.\n")
VI_NV = ("- CHAOS (con thú): quái thú lông đen khổng lồ, LUÔN ĐỦ 2 TAY, bờm đen ánh trắng, mõm chó dài tù, tai nhọn cao, mắt TRẮNG phát sáng, vòng dây thừng quanh cổ, "
         "mảnh áo trắng rách trên ngực, cơ bắp cuồn cuộn, tay vuốt đen, jean rách, giày cũ.\n"
         "- DEPRESSED (con mèo): mèo mướp xám tô xám, tơi tả kiệt sức, mắt hé phát sáng TÍM con ngươi vòng tròn, áo choàng đen cổ cao mây đỏ rách. Cận mặt giữ đúng mặt.\n"
         "BỐI CẢNH: đáy và miệng một hố khổng lồ giữa thành phố đổ nát, đá vụn, bụi, trời xám nhạt. Chỉ 2 nhân vật này.")
VI_TIENG = "Chỉ tiếng hiệu ứng. Không nhạc nền, không nhạc, không giọng, không thoại, không hát.\nLOẠI TRỪ: không màu nào ngoài tím và đỏ, không 3D, không ảnh thật, không chữ, không phụ đề, không thêm nhân vật, không đổi mặt."

PH = {}
PH['3A1'] = dict(ten='Gồng cú kết liễu → mọi tiếng tắt → nắm đấm rơi rất chậm → trắng xoá → nổ lan tới chân trời (flashback ảnh cũ chèn lúc dựng, ngay trước trắng xoá)',
  giay=10, dau='dau-3a1', mood="heavy, silent and final, then a world-shaking blast",
  hai="the cat lies at the bottom of the crater; the beast stands above him astride the crater rim, his fist raised high over the cat.",
  beats="""0.0–1.5s: exactly @image_1, instantly moving: the black aura around the beast surges up like black flames with thin red lightning, pebbles and dust float upward, the air trembles. CAMERA: slow push up toward the raised fist.
1.5–3.0s: hard cut, close-up of the raised fist. ACTION: the huge black fist clenches tighter, the aura coils around the forearm like black fire, knuckles creak, red lightning crawls over it. CAMERA: still, faint tremble.
3.0–4.0s: hard cut, extreme close-up of the beast's face from below. ACTION: his glowing white eyes narrow, no grin now, cold and final. CAMERA: still.
4.0–6.0s: hard cut, the cat's point of view from the crater floor looking straight up. ACTION: the fist comes down in extreme slow motion, growing until it fills the whole frame, floating dust hanging in the air. CAMERA: completely still.
6.0–6.5s: hard cut. ACTION: the whole frame goes pure white.
6.5–10.0s: hard cut, super wide aerial view of the ruined city. ACTION: a gigantic white-and-black explosion dome bursts out of the crater, a ring shockwave of dust races across the whole city to the horizon, ruined buildings are blown flat in a widening ring, thin red lightning inside the dust. CAMERA: still, slow pull back.""",
  snd="SOUND: deep rumbling aura and crackling red lightning at 0s; knuckles creaking at 1.5s; then everything goes silent from 3s, only a faint slow heartbeat; total silence at 6s; one massive explosion boom at 6.5s followed by a long rolling rumble and wind.",
  vi_map="BẢN ĐỒ: mèo nằm dưới đáy hố; Chaos đứng trên miệng hố ngay phía trên, nắm đấm giơ cao trên đầu mèo.",
  vi="""0.0–1.5s: đúng @image_1, chuyển động ngay: aura đen quanh Chaos bốc lên như lửa đen có sét đỏ mảnh, sỏi và bụi bay ngược lên, không khí rung lên. MÁY: đẩy chậm lên phía nắm đấm.
1.5–3.0s: cắt, cận nắm đấm đang giơ. Nắm đấm đen khổng lồ siết chặt hơn, aura cuộn quanh cẳng tay như lửa đen, khớp tay kêu răng rắc, sét đỏ bò trên đó. MÁY: đứng, rung khẽ.
3.0–4.0s: cắt, cận cực sát mặt Chaos từ dưới lên. Mắt trắng nheo lại, không còn nhếch mép, lạnh lùng dứt khoát. MÁY: đứng.
4.0–6.0s: cắt, góc nhìn của mèo từ đáy hố nhìn thẳng lên. Nắm đấm giáng xuống CỰC CHẬM, to dần tới khi lấp kín khung, bụi lơ lửng đứng yên. MÁY: đứng yên hẳn.
(lúc dựng: chèn flashback ảnh cũ Ep 0–1, hạt phim, mỗi hình ~0,3s: 3 đứa quen nhau → cười đùa → mèo trắng → đêm cửa sổ → máu)
6.0–6.5s: cắt. Toàn khung trắng xoá.
6.5–10.0s: cắt, toàn cảnh siêu rộng từ trên cao. Vòm nổ trắng đen khổng lồ bùng lên từ hố, vòng sóng bụi chạy qua cả thành phố tới chân trời, nhà đổ nát bị thổi rạp theo vòng lan rộng, sét đỏ mảnh trong bụi. MÁY: đứng, lùi chậm ra.""",
  vi_tieng="TIẾNG: aura rền trầm + sét đỏ lách tách 0s; khớp tay răng rắc 1.5s; từ 3s mọi tiếng tắt, chỉ còn nhịp tim chậm khe khẽ; im lặng tuyệt đối 6s; một tiếng nổ cực lớn 6.5s rồi tiếng rền cuộn dài + gió.")
PH['3A2'] = dict(ten='Khói tan, nhìn thẳng từ trên: nắm đấm cắm ngay cạnh đầu mèo → trễ 1 nhịp, nửa mặt đất bên kia sập thành vực',
  giay=6, dau='dau-3a2', mood="still and stunned after the blast",
  hai="straight top-down view: the cat lies on his back in the middle; the beast kneels on the right with his fist buried in the ground just left of the cat's head; the abyss opens on the far left.",
  beats="""0.0–2.0s: exactly @image_1, instantly moving: thick smoke and dust slowly clear from the top-down view, revealing the beast's black fist buried deep in the cracked ground right beside the cat's head; the cat lies frozen, untouched. CAMERA: slow pull up.
2.0–3.5s: hard cut, close-up of the cat's face on the ground. ACTION: his purple eyes are wide and trembling, the huge black fist just beside his cheek, grit trickling down. CAMERA: still.
3.5–6.0s: hard cut, wide top-down view again. ACTION: one beat late, cracks race out from the fist and the whole half of the ground on the far side of the fist breaks away and collapses into a bottomless black abyss, slabs tumbling into the dark; the side with the cat stays. CAMERA: completely still, hold.""",
  snd="SOUND: wind and settling dust at 0s; trickling grit and a shaky breath-less silence at 2s; deep cracking at 3.5s, then a huge rumbling collapse falling away into the depths at 4s.",
  vi_map="BẢN ĐỒ: nhìn thẳng từ trên xuống: mèo nằm ngửa ở giữa; Chaos quỳ bên phải, nắm đấm cắm xuống đất ngay bên trái đầu mèo; vực mở ra ở phía xa bên trái.",
  vi="""0.0–2.0s: đúng @image_1, chuyển động ngay: khói bụi dày tan dần trong góc nhìn từ trên, lộ ra nắm đấm đen của Chaos cắm sâu xuống đất nứt ngay cạnh đầu mèo; mèo nằm đơ, không hề bị chạm. MÁY: kéo chậm lên.
2.0–3.5s: cắt, cận mặt mèo trên mặt đất. Mắt tím mở to run run, nắm đấm đen khổng lồ ngay sát má, sạn đất lăn xuống. MÁY: đứng.
3.5–6.0s: cắt, toàn cảnh nhìn thẳng từ trên. Trễ 1 nhịp, vết nứt chạy ra từ nắm đấm, cả nửa mặt đất phía bên kia nắm đấm gãy rời, sập xuống vực đen sâu không đáy, từng tảng đá rơi vào bóng tối; nửa có mèo vẫn còn. MÁY: đứng yên hẳn, giữ.""",
  vi_tieng="TIẾNG: gió + bụi lắng 0s; sạn lăn + im lặng run rẩy 2s; tiếng nứt trầm 3.5s, rồi tiếng sập rền dội xuống vực sâu 4s.")

kh = []
for k, p in PH.items():
    en = (glob(p['giay'], p['hai'], p['mood']) + "[CHARACTER LOCK] (copy exactly from @image_1, never redesign)\n" + BEAST + "\n" + CAT + "\n" + SET + "\n\n"
          + "[TIMESTAMPED CHOREOGRAPHY]\n" + p['beats'] + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + " " + EXC_SND + "\n" + EXC + "\n")
    vi = (VI_CHUNG + p['vi_map'] + "\n\n[KHOÁ NHÂN VẬT] (chép đúng @image_1, không vẽ lại)\n" + VI_NV + "\n\n[KỊCH BẢN THEO GIÂY]\n" + p['vi']
          + "\n\n[TIẾNG & LOẠI TRỪ]\n" + p['vi_tieng'] + " " + VI_TIENG + "\n")
    print(k, len(en))
    assert len(en) <= MAX, f'{k} quá dài {len(en)}'
    open(f'{D}/{k}.en.txt', 'w', encoding='utf-8').write(en)
    open(f'{D}/{k}.vi.txt', 'w', encoding='utf-8').write(vi)
    row = {'so': k, 'ten': p['ten'], 'giay': p['giay'], 'nhip': 'nhịp 24 hình/giây', 'keys': [p['dau']],
           'model': 'Kling 4.5 · nháp 480p · chỉ ảnh đầu', 'usd': round(p['giay'] * 0.049, 2), 'cau': vi, 'cau_en': en, 'tt': 'cho',
           'ghi': 'Nối tiếp 2C: manga đen trắng, chỉ tím + đỏ. 2 nhân vật. Không ảnh cuối. Không ghi số đòn.'}
    if os.path.exists(f'{D}/{k}.mp4'): row['video'] = f'clip-{k.lower()}'
    kh.append(row)
KH = os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-3a.json')
json.dump(kh, open(KH, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# Tự đẩy kế hoạch lên Lab (chỉ các phần đã có ảnh đầu trên Lab: truyền tên phần qua tham số, vd `kehoach_3a.py 3A1`).
chon = sys.argv[1:] or list(PH)
json.dump([r for r in kh if r['so'] in chon], open(KH + '.lab.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
r = subprocess.run([r'D:\Microsoft VS Code\Code.exe', 'lab/studio.js', 'kehoach', CANH, KH + '.lab.json'], cwd=os.path.join(ROOT, '..', 'meme-anime-lab'),
                   env={**os.environ, 'ELECTRON_RUN_AS_NODE': '1'}, capture_output=True, text=True, encoding='utf-8', errors='replace')
print('Lab:', (r.stdout + r.stderr).strip().splitlines()[-1:] or r.returncode)
