# Cảnh 1C + 1D bằng Kling 4.5 (anh 18/12: "1c 1d chuyển sang cho kling làm, combat bắt đầu từ đấy").
# (anh 18/12) Anh KHÔNG đọc câu lệnh nữa, chỉ duyệt TIMELINE → mỗi nhịp khai `tl` tiếng Việt (giây, việc xảy ra, máy quay) + câu tiếng Anh gửi model; Lab chỉ hiện timeline.
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_1cd.py  -> ghi câu lệnh out/fin2-1fg/1cd/*.en.txt + đẩy kế hoạch lên Lab (f2-1c, f2-1d).
import json, os, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '1cd'); MAX = 4900

LOOK = ("2D hand-drawn Japanese TV action anime at 24 fps, hard cuts, 16:9. LOOK: bold black ink outlines, big flat shapes, hard two-tone cel shadows, large solid blacks, few lines on bodies. "
        "LIGHT: blood-red sky with dark torn clouds, purple-black ruined concrete, one low yellow sun, thin yellow rim light.\n"
        "MOTION: real weight and inertia; body leads, clothes and dust follow; smear frames on fast moves; a tiny freeze on every heavy contact. High speed, no standing still.\n"
        "CAMERA: low, tilted, close to the action, never a flat symmetric side view with both standing. ")
DOG = ("- THE TAN DOG: tall cartoon dog-man, long blunt muzzle with one big solid black nose at its tip, two upright rounded ears, calm half-lidded eyes, tiny smirk even while fighting, light grey ribbed sweater, "
       "pale blue jeans with rolled cuffs, red and white sneakers. TWO arms. He fights only with fists, kicks and speed: NO aura, NO energy, NO glow.")
CAT = ("- THE CALICO CAT: fluffy calico cat standing upright, orange, brown and black fur, cream muzzle, white whiskers, sad half-closed lavender eyes with ripple rings, long black high-collared cloak with red lining and red clouds outlined in white. "
       "TWO ears, TWO paws. Same face in every close-up.")
MAN = ("- THE MAN IN BLACK: short neat black hair, long black coat with red lining and red clouds outlined in white, black trousers, sandals, both fists on a thick rusty iron chain. ALWAYS seen from behind or as a dark silhouette; his face is never shown.")
EXC = ("Sound effects only. No background music, no music, no voice, no dialogue, no singing.\n"
       "EXCLUDE: 3D, photoreal texture, glossy bloom, text, subtitles, extra characters, extra limbs, face change, magic circles, energy beams, glowing aura, blood.")

# nhịp: (từ, đến, "việc xảy ra" VN, "máy" VN, câu EN)
P = {
 # bản 2 (anh 18/12: "depress cũng cần thể hiện chiêu thức, nó là Pain cơ mà, làm lên 15s") — chiêu Pain: đẩy, hút, que đen, nhấc đất đá. Chiêu đẩy thường, KHÔNG phải cú lớn (để dành 4B/5D).
 'f2-1c': dict(so='1C', ten='Chill đấu Depressed', dau='c1-c.png', hoc='danh-1,danh-2,danh-3,lao-chop-ky-uc', lock=[DOG, CAT + " POWER: he bends gravity with an open paw, shown only as warped air with a thin lavender edge, and flying rubble; he also fights with short black metal rods."],
  map="the dog attacks from the LEFT toward the RIGHT; the cat is on the RIGHT. Ruined straight avenue, low sun.",
  nhip=[
   (0.0, 1.0, "Chill lao thẳng tới, nắm đấm to dần choán khung.", "Qua vai Depressed, đẩy nhanh vào nắm đấm",
    "exactly @image_1, already at full speed: the dog flies in, his fist swelling until it nearly fills the frame. CAMERA: fast push toward the fist."),
   (1.0, 2.2, "CHIÊU ĐẨY: Depressed giơ một tay. Nắm đấm khựng ngay trước lòng bàn tay, rồi Chill bị thổi bay.", "Cận bàn tay và nắm đấm, giật lùi",
    "hard cut, tilted close-up. The cat calmly lifts one open paw, palm toward the fist: it stops dead a hair away, air warps, then an invisible blast hurls the dog back to the LEFT and peels the road open. CAMERA: freeze, then violent jerk back."),
   (2.2, 3.2, "Chill lộn một vòng, cắm chân phanh lại, cười nhếch.", "Thấp, lùi theo",
    "hard cut, low shot. The dog flips once, lands, sneakers gouging two trenches, looks up with a tiny smirk. CAMERA: sliding back with him."),
   (3.2, 4.4, "CHIÊU HÚT: Depressed xoè tay, Chill bị giật bổng khỏi đất bay về phía mình. Que đen trượt ra khỏi tay áo.", "Chạy theo Chill rồi tới que đen",
    "hard cut. The cat opens his other paw and pulls: the dog is ripped off the ground and dragged through the air toward him with loose rubble; a black rod slides out of the cat's sleeve, aimed at him. CAMERA: rushing along with the dog."),
   (4.4, 5.6, "Que đen đâm xuyên người Chill, nhưng chỉ là tàn ảnh. Chill đã ở sau lưng.", "Cận que đen, hất máy ra sau",
    "hard cut, close-up. The rod stabs straight through the dog, but it is a flat AFTERIMAGE that breaks into ink strokes; the real dog is already behind the cat's shoulder. CAMERA: snap pan to him."),
   (5.6, 7.0, "Áp sát: đấm đá dồn dập, Depressed múa hai que đen đỡ, que gãy vụn.", "Máy thấp vòng nhanh quanh hai bên",
    "hard cut, low medium shot. A relentless exchange too fast to follow: the dog's fists and spinning kicks against two black rods, parries, dodges, until the rods shatter. CAMERA: fast low arc. FX: smears, white sparks."),
   (7.0, 8.4, "NHẤC ĐẤT TRỜI: Depressed bay lên, hai tay nâng. Mặt đường và cả toà nhà bị nhổ khỏi đất, ném xuống Chill.", "Sát đất ngước lên, toàn cảnh rộng",
    "hard cut, wide shot from the ground. The cat floats up, cloak spread, raising both paws: road slabs and whole ruined buildings tear loose, rise around him, then hurtle down at the dog. CAMERA: low, tilting up."),
   (8.4, 9.8, "Chill chạy, nhảy trên từng tảng đá đang rơi, đấm vỡ toà nhà, xuyên thẳng tới.", "Đuổi sát sau lưng Chill",
    "hard cut. The dog sprints and leaps from falling slab to slab, punches straight through a building and bursts out of the dust right before the cat. CAMERA: chasing close behind him, debris whipping past the lens."),
   (9.8, 11.0, "CÚ ĐẤM TRÚNG MÁ: loé đen trắng, khựng lại, mặt Depressed méo đi.", "Cận cực sát điểm chạm, rung mạnh",
    "hard cut, extreme close-up. His solid fist sinks into the cat's cheek, the face squashes around the knuckles; one black-and-white inverted impact frame, a short freeze, then the force releases. CAMERA: locked, then violent shake. FX: radial ink lines."),
   (11.0, 12.2, "Depressed văng xa, xuyên toà nhà đổ, cày xuống mặt đường.", "Toàn cảnh, đuổi theo",
    "hard cut, wide tilted shot. The cat is shot to the RIGHT like a bullet, through a ruined building, ploughing a long trench. CAMERA: fast tracking. FX: dust wall."),
   (12.2, 13.4, "Chill giậm vỡ đường, bật lên trời đuổi theo, vung cú đấm lớn.", "Sát đất ngước lên",
    "hard cut, camera on the ground. The dog's sneaker shatters the road and he shoots up into the red sky toward the RIGHT in under half a second, right fist pulled far back. CAMERA: whip tilt up."),
   (13.4, 15.0, "Xích sắt phóng từ dưới lên quấn cổ chân, giật Chill rơi thẳng xuống, đập thủng mặt đường.", "Cận cổ chân, rồi rơi theo tới đất",
    "hard cut, mid-air. A thick rusty iron chain shoots up from the LOWER LEFT, coils around his ankle and yanks; he is ripped out of the sky and slams into the road, slabs jump, dust swallows the frame. CAMERA: plunging with him. No person holding the chain is seen."),
  ],
  snd="SOUND: whoosh; deep air blast at 1.8s; skidding; low reverse suck at 3.2s; metal stab then hush at 4.6s; rapid blows and clanging rods; earth tearing and rumbling at 7s; concrete bursts; one huge punch at 9.8s; crashes; ground blast; rattling chain, iron clank, heavy slam at 14.4s."),
 # bản 2 (anh 18/12): Chill đứng dậy → định lao → 2 chân bị xích → xích bò lên trói khắp người → Chud ở xa giữ 2 xích, quay lưng về máy. Kết nối vào 1E (máy ở sau tay Chill, mèo trước mặt trời).
 'f2-1d': dict(so='1D', ten='Chill bị xích', dau='d2-a.png', hoc='danh-1,lo-1', lock=[DOG, MAN.replace("both fists on a thick rusty iron chain", "one thick rusty iron chain in EACH fist")],
  map="the dog faces RIGHT toward the sun; the two chains run from his ankles back to the LEFT, far down the avenue, to the man. Only the last shot looks along the avenue from behind the man.",
  nhip=[
   (0.0, 1.5, "Bụi tan. Chill chống tay đứng dậy khỏi hố, phủi áo, vẫn tỉnh bơ.", "Thấp, đẩy chậm, bụi trôi qua máy",
    "exactly @image_1, instantly moving: dust rolls off, pebbles fall, the dog pushes himself up to his feet and flicks dust off his sweater, unbothered. CAMERA: low slow push in."),
   (1.5, 2.6, "Chill khuỵu gối lấy đà, phóng vọt đi.", "Sát đất, bên cạnh giày",
    "hard cut, camera by his shoes. He drops into a sprint stance and explodes forward to the RIGHT, the road cracking behind him. CAMERA: whip pan after him. FX: dust burst, speed lines."),
   (2.6, 3.8, "Khựng! Hai chân bị giật ngược, Chill chúi người, chống tay xuống đường.", "Giật dừng đột ngột",
    "hard cut, side low angle. Both chains snap straight: his two legs are jerked back at once, his body whips forward and he catches himself on both hands. CAMERA: stops dead with the jolt, shake. FX: rust bursting off the links."),
   (3.8, 5.0, "Chill ngoái xuống: mỗi cổ chân một sợi xích. Mày nhướn lên.", "Cận hai cổ chân, hất lên mặt",
    "hard cut, close-up of both ankles, each wrapped by its own chain, links grinding; tilt up to his face looking down at them, one brow slowly lifting. CAMERA: quick tilt up."),
   (5.0, 7.2, "Xích sống dậy, bò như rắn: quấn chân, siết bụng, trói hai tay, vòng qua ngực và vai.", "Cận chạy dọc theo xích đang bò lên",
    "hard cut, quick close shots. The chains come alive and climb him like iron vines: loop after loop stacks around the jeans, the grey sweater, the sleeves and the shoulders, until he is wrapped in rusty iron like a cocoon, only his head, fists and sneakers free. CAMERA: spiralling upward with the moving links."),
   (7.2, 8.4, "Chill gồng hết sức, mắt xích kêu răng rắc nhưng không đứt.", "Cận mặt và nắm đấm, rung",
    "hard cut, tilted close shot. He flexes with all his power, the iron links spark and groan but do not break; his smirk turns serious, eyes sharp. CAMERA: slight shake, slow push."),
   (8.4, 10.0, "Máy bay ngược dọc hai sợi xích, rất xa: Chud đứng quay lưng về máy, mỗi tay ghì một sợi. Chill bé xíu trước mặt trời.", "Lùi thật nhanh theo xích, dừng sau lưng Chud",
    "hard cut. CAMERA: flies backwards very fast along the two taut chains, far down the avenue, and stops low behind the man. ACTION: strictly FROM BEHIND, dark silhouette on the right third, legs braced, one chain in each fist, coat whipping; far away the chain-wrapped dog is tiny before the low sun."),
  ],
  snd="SOUND: falling pebbles, dust hiss; launch blast at 1.6s; double iron clank and jolt at 2.6s; slow grinding links; fast rattling chains at 5s; groaning metal at 7.2s; rushing chain rattle, then wind and coat flapping at 9s."),
}

# (18/12 khuya) 1D nguyên 10s bị fal chặn nội dung 2 lần → tách 2 lần tạo, cùng timeline: D1 = 4 nhịp đầu, D2 = xích bò + gồng + Chud (ảnh đầu riêng, Chill đứng hiên ngang).
_d = P.pop('f2-1d'); _n = _d['nhip']
_lui = lambda L, t: [(round(a - t, 2), round(b - t, 2), *c) for a, b, *c in L]
P['f2-1d/1'] = {**_d, 'so': '1D-1', 'ten': 'Đứng dậy, phát hiện hai chân bị xích', 'nhip': _n[:4], 'lock': [DOG],
  'map': "the dog faces RIGHT toward the sun; the two chains run from his ankles back to the LEFT, out of frame.",
  'snd': "SOUND: falling pebbles, dust hiss; launch blast at 1.6s; double iron clank and jolt at 2.6s; slow grinding links at 4s."}
# 1D-2 bản anh đổi (18/12 khuya): "xích từ 2 phía khác văng ra quấn vào 2 tay cố định nó tại chỗ, Chud lộ nửa mặt trong bóng tối" (đoạn xích trói khắp người bị bộ lọc hiểu nhầm).
# Mặt Chud: ẢNH CUỐI đồ thẳng từ mặt gốc FIN_AKA_CHUD.png → Kling không được tự bịa mặt.
CHUD = ("- THE MAN IN BLACK (copy @image_2 exactly): tired middle-aged man, round heavy face, soft wide jaw, very thick straight black eyebrows, thin rectangular glasses, drooping mouth, stubble, short neat dark hair, high black collar with red lining. "
        "Half of his face always stays in solid black shadow. He never speaks, his mouth stays closed.")
P['f2-1d/2'] = {**_d, 'so': '1D-2', 'ten': 'Xích khoá hai tay, Chud lộ nửa mặt', 'dau': 'e-dau2.png', 'cuoi': 'ch-c.png', 'lock': [DOG, CHUD],
  'map': "the dog is LEFT of centre facing RIGHT; one chain comes from the upper LEFT, the other from the RIGHT. The man appears only in the last shot.",
  'nhip': [
   (0.0, 1.0, "Hai sợi xích từ hai phía phóng tới như lao móc, quấn chặt hai cẳng tay Chill.", "Bay theo đầu xích, khựng khi chạm",
    "exactly @image_1, instantly moving: both chains shoot in like harpoons from opposite sides and snap around his two forearms in the same instant. CAMERA: rushing with the chain, hard stop on contact. FX: sparks, rust flakes."),
   (1.0, 2.1, "Xích căng về hai hướng, ghim Chill đứng nguyên một chỗ. Giày cày xuống đường.", "Thấp, nghiêng, giật theo xích",
    "hard cut, low tilted three-quarter shot. Both chains snap straight as steel bars toward opposite sides, one arm pulled up high, the other down low; he plants his sneakers and is held on the spot. CAMERA: jolt, shake. FX: dust ring, road cracking under his shoes."),
   (2.1, 3.2, "Chill giằng mạnh, xích rung bần bật nhưng không nhúc nhích. Nụ cười tắt, mắt sắc lại.", "Cận mặt và nắm đấm, đẩy vào",
    "hard cut, tilted close-up of his face beside one chained fist. He pulls back with all his power, the links spark and ring but do not move; his smirk disappears, his eyes turn sharp toward the RIGHT. CAMERA: fast push in."),
   (3.2, 5.0, "Máy lao dọc sợi xích vào bóng tối. Ánh đỏ quét qua: nửa khuôn mặt Chud hiện ra, tay ghì xích, kính loé.", "Lao dọc xích, dừng ở cận mặt Chud",
    "hard cut, the camera races along the chain into pure black darkness and stops. A hard red light slides in and reveals half of the man's face and his fist gripping the chain, a thin glint runs across one lens; he is perfectly still, only the chain trembles. Ends exactly as @image_2."),
  ],
  'snd': "SOUND: two chains whistling through the air, double iron clank at 0.6s; hard metal jolt at 1s; ringing links at 2.1s; fast rattle along the chain at 3.2s, then near silence with one low creak at 4.2s."}

LAB = os.path.join(ROOT, '..', 'meme-anime-lab')
NODE = [r'D:\Microsoft VS Code\Code.exe'] if os.name == 'nt' else ['node']
def lab(*a):
    for _ in range(4):
        r = subprocess.run(NODE + ['lab/studio.js', *a], cwd=LAB, capture_output=True, text=True, env={**os.environ, 'ELECTRON_RUN_AS_NODE': '1'})
        if r.returncode == 0: return
        if 'fetch failed' not in r.stdout: break
    raise SystemExit(r.stdout + r.stderr)

if __name__ == '__main__':
    import sys
    import itertools
    anh = sys.argv[sys.argv.index('--anh') + 1].split(',') if '--anh' in sys.argv else []   # --anh 1C,1D-2 = đưa ảnh đầu của các phần đó
    for canh, nhom in itertools.groupby(P.items(), lambda kv: kv[0].split('/')[0]):
      rows = []
      for ma, p in nhom:
        giay = p['nhip'][-1][1]; muc = 'dau-' + (ma.split('/') + ['moi'])[1] if '/' in ma else 'dau-moi'
        assert all(a[1] == b[0] for a, b in zip(p['nhip'], p['nhip'][1:])), 'mốc giây hở'
        en = (f"[GLOBAL VISUAL DIRECTION]\n@image_1 is the first frame: follow its exact art style, colours and characters. {giay:g}-second " + LOOK + "\nSCREEN DIRECTION: " + p['map']
              + "\n\n[CHARACTER LOCK] (copy exactly from @image_1; nobody else appears)\n" + '\n'.join(p['lock'])
              + "\n\n[TIMESTAMPED CHOREOGRAPHY]\n" + '\n'.join(f"{a:.1f}–{b:.1f}s: {e}" for a, b, _, _, e in p['nhip'])
              + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + ' ' + EXC + '\n')
        print(p['so'], len(en), 'ký tự ·', len(p['nhip']), 'nhịp /', giay, 's · $%.2f' % (giay * .049 + 1e-9)); assert len(en) <= MAX, 'quá dài'
        open(f"{D}/{p['so']}.en.txt", 'w', encoding='utf-8').write(en)
        row = {'so': p['so'], 'ten': p['ten'], 'giay': giay, 'keys': [muc] + ([muc.replace('dau', 'cuoi')] if p.get('cuoi') else []), 'model': 'Kling 4.5 · nháp 480p', 'usd': round(giay * .049 + 1e-9, 2), 'tt': 'cho', 'cau_en': en,
               'tl': [{'tu': a, 'den': b, 'ke': k, 'may': m} for a, b, k, m, _ in p['nhip']]}
        if os.path.exists(f"{D}/{p['so']}.mp4"): row.update(video='clip-' + muc[4:])
        rows.append(row)
        if '--thu' not in sys.argv:
            lab('hoc', canh, p['hoc'])
            if p['so'] in anh: lab('dua', canh, muc, f"{D}/{p['dau']}", '--ten', 'Khung đầu ' + p['so'])
            if p['so'] in anh and p.get('cuoi'): lab('dua', canh, muc.replace('dau', 'cuoi'), f"{D}/{p['cuoi']}", '--ten', 'Khung cuối ' + p['so'])
      if '--thu' in sys.argv: continue
      f = f"{D}/{canh}.lab.json"; json.dump(rows, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); lab('kehoach', canh, f)
