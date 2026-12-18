# Cảnh 1C + 1D bằng Kling 4.5 (anh 18/12: "1c 1d chuyển sang cho kling làm, combat bắt đầu từ đấy").
# (anh 18/12) Anh KHÔNG đọc câu lệnh nữa, chỉ duyệt TIMELINE → mỗi nhịp khai `tl` tiếng Việt (giây, việc xảy ra, máy quay) + câu tiếng Anh gửi model; Lab chỉ hiện timeline.
# Chạy: python3 tools/anime2d/fin2_1fg/kehoach_1cd.py  -> ghi câu lệnh out/fin2-1fg/1cd/*.en.txt + đẩy kế hoạch lên Lab (f2-1c, f2-1d).
import json, os, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
D = os.path.join(ROOT, 'out', 'fin2-1fg', '1cd'); MAX = 4900

LOOK = ("2D hand-drawn Japanese TV action anime at 24 fps, hard cuts, 16:9. LOOK: bold black ink outlines, big flat shapes, hard two-tone cel shadows, large solid blacks, few lines on bodies. "
        "LIGHT: blood-red sky with dark torn clouds, purple-black ruined concrete, one low yellow sun, thin yellow rim light.\n"
        "MOTION: real weight and inertia; body leads, clothes and dust follow; smear frames on fast moves; a tiny freeze on every heavy contact. Everything at high speed, no standing still, no slow walk.\n"
        "CAMERA: low, tilted, close to the action, never a flat symmetric side view with both standing. ")
DOG = ("- THE TAN DOG: tall cartoon dog-man, long blunt muzzle with one big solid black nose at its tip, two upright rounded ears, calm half-lidded eyes, tiny smirk even while fighting, light grey ribbed sweater, "
       "pale blue jeans with rolled cuffs, red and white sneakers. TWO arms. He fights only with fists, kicks and speed: NO aura, NO energy, NO glow.")
CAT = ("- THE CALICO CAT: fluffy calico cat standing upright, orange, brown and black fur, cream muzzle, white whiskers, sad half-closed lavender eyes with ripple rings, long black high-collared cloak with red lining and red clouds outlined in white. "
       "TWO ears, TWO paws. Same face in every close-up.")
MAN = ("- THE MAN IN BLACK: short neat black hair, long black coat with red lining and red clouds outlined in white, black trousers, sandals, both fists on a thick rusty iron chain. ALWAYS seen from behind or as a dark silhouette; his face is never shown.")
EXC = ("Sound effects only. No background music, no music, no voice, no dialogue, no singing.\n"
       "EXCLUDE: 3D, photoreal texture, glossy bloom, text, subtitles, extra characters, extra limbs, face change, shock rings, magic circles, energy beams, blood.")

# nhịp: (từ, đến, "việc xảy ra" VN, "máy" VN, câu EN)
P = {
 'f2-1c': dict(so='1C', ten='Chill đấu Depressed', dau='c1-c.png', hoc='danh-1,danh-2,danh-3,lao-chop-ky-uc', lock=[DOG, CAT],
  map="the dog comes from the LEFT and always attacks toward the RIGHT; the cat is on the RIGHT. Ruined straight avenue, sun low at its far end.",
  nhip=[
   (0.0, 1.0, "Chill lao thẳng tới, nắm đấm to dần choán khung. Mắt Depressed mở bừng.", "Qua vai Depressed, đẩy nhanh vào nắm đấm",
    "exactly @image_1, already moving at full speed. ACTION: the dog flies at the cat, his fist swelling until it nearly fills the frame; the cat's ringed eye snaps wide open. CAMERA: fast push toward the fist. FX: road chips and wind streaks."),
   (1.0, 2.0, "Depressed nghiêng đầu né sát ria. Sức gió cú đấm xé toạc bức tường phía sau.", "Cận mặt, lia theo nắm đấm",
    "hard cut, tilted close-up. ACTION: the cat whips his head aside, the fist passes a hair from his whiskers; the wind of the punch tears a ruined wall apart behind him. CAMERA: whip pan following the fist. FX: fur blown flat, concrete bursting outward."),
   (2.0, 3.5, "Đấm, đá liên hoàn. Depressed đỡ, gạt, lùi từng bước, đường nứt dưới chân.", "Máy thấp vòng nhanh quanh hai bên",
    "hard cut, low medium shot. ACTION: the dog unleashes a relentless flurry of punches and a spinning kick, too fast to follow; the cat parries with forearms and swirling cloak, forced back, feet gouging the road. CAMERA: fast low arc around them, staying on the same side. FX: smears, white sparks on each block, dust."),
   (3.5, 4.8, "Depressed phản đòn, vuốt chém ngang người Chill. Chỉ là tàn ảnh, Chill đã ở sau lưng.", "Cận vuốt, rồi hất máy ra sau lưng",
    "hard cut, close-up. ACTION: the cat strikes back, his claws slash straight through the dog's chest, but it is only a flat AFTERIMAGE that breaks into ink strokes; the real dog is already behind his shoulder, smirking, fist cocked. CAMERA: snap pan from the claws to the dog. FX: three white claw lines, dissolving ink."),
   (4.8, 6.0, "Cú đấm trúng thẳng má Depressed. Loé đen trắng, khựng lại, mặt méo đi.", "Cận cực sát điểm chạm, rung mạnh",
    "hard cut, extreme close-up. ACTION: the dog's solid fist sinks into the cat's cheek, the face squashes around the knuckles; one black-and-white inverted impact frame, a short freeze, then full force releases. CAMERA: locked on the contact, violent shake on release. FX: thick radial ink speed lines, saliva drops."),
   (6.0, 7.3, "Depressed văng xa, xuyên qua toà nhà đổ, cày xuống mặt đường.", "Toàn cảnh xa, máy đuổi theo",
    "hard cut, wide tilted shot. ACTION: the cat is launched to the RIGHT like a bullet, smashes through a ruined building and ploughs a long trench into the road. CAMERA: fast tracking along his flight. FX: collapsing concrete, a dust wall rolling at the lens."),
   (7.3, 8.7, "Chill không cho thở: giậm vỡ mặt đường, bật vọt lên trời đuổi theo, vung cú đấm lớn.", "Sát đất ngước lên",
    "hard cut, camera on the ground. ACTION: the dog's sneaker stamps the road, it shatters, and he shoots up into the red sky toward the RIGHT in under half a second, body twisted, right fist pulled far back for a huge blow. CAMERA: whip tilt up. FX: slabs thrown up past the lens."),
   (8.7, 10.0, "Giữa trời, xích sắt phóng vào khung, quấn chặt cổ tay Chill.", "Cận nắm đấm, khựng ngay khi xích siết",
    "hard cut, mid-air close shot of the dog swinging his fist. ACTION: a thick rusty iron chain shoots in from the LOWER RIGHT edge and coils tight around his right wrist; the punch stops dead, his brow lifts. CAMERA: flying with him, stops with the jolt. FX: sparks and rust flakes. End on his face and the chained fist, both clear."),
  ],
  snd="SOUND: wind roar and whoosh at 0s; whip-crack miss and wall burst at 1s; rapid dry blows at 2s; claw slash then sudden hush at 3.5s; one huge deep punch at 4.8s; concrete crashes at 6s; ground blast at 7.3s; rattling chain and hard metal clank at 8.7s."),
 'f2-1d': dict(so='1D', ten='Chill bị xích', dau='d1-c.png', hoc='danh-1,danh-3', lock=[DOG, MAN],
  map="the dog is up in the air on the LEFT; the man stands on the road on the RIGHT; the chain always runs from the man's two fists to the dog's right wrist. Ruined straight avenue, low sun.",
  nhip=[
   (0.0, 1.0, "Xích căng thẳng như thanh thép. Cả người Chill giật ngược giữa không trung.", "Nghiêng, giật mạnh theo xích",
    "exactly @image_1, instantly moving. ACTION: the chain snaps straight as a steel bar, the dog's whole body is yanked to a stop in mid-air, legs and sweater swing past him. CAMERA: hard jolt along the chain. FX: rust bursting off the links."),
   (1.0, 2.0, "Cận cổ tay: mắt xích siết, nắm đấm run lên cố giằng.", "Cận cực sát, rung nhẹ",
    "hard cut, extreme close-up of the wrist. ACTION: the links grind tighter into the grey sleeve, his solid fist trembles as he pulls against it. CAMERA: tiny shake, slow push. FX: small orange sparks between the links."),
   (2.0, 3.5, "Máy lao dọc sợi xích xuống đất: Chud ghì xích, chân cắm nứt mặt đường.", "Chạy dọc xích, dừng thấp sau lưng Chud",
    "hard cut. CAMERA: races down along the taut chain from the sky to the road and stops low behind the man. ACTION: seen strictly from behind, he leans back with legs braced wide, both fists locked on the chain, the road cracking under his sandals, coat whipping. FX: dust blown from his feet."),
   (3.5, 4.7, "Chud xoay người, quật xích qua vai. Chill bị kéo tuột khỏi bầu trời.", "Từ sau lưng Chud, hất theo đường xích",
    "hard cut, behind the man. ACTION: he twists his whole body and heaves the chain over his shoulder; far above, the dog is ripped out of the sky and swung down in a wide arc. CAMERA: whip pan following the arc. FX: the chain drawn as one thick black smear."),
   (4.7, 6.0, "Chill đập xuống đường. Mặt đường sụp thành hố, bụi đá ập vào máy.", "Sát đất, rung mạnh",
    "hard cut, camera on the road. ACTION: the dog slams down back first, the avenue caves in under him, slabs tilt up, nearby ruins shake and drop pieces. One black-and-white impact frame on contact. CAMERA: violent shake. FX: dust wall and stones flying past the lens."),
   (6.0, 8.0, "Bụi tan: Chill quỳ một gối, tay bị xích giơ lên trước máy, ngẩng mắt nhìn. Xích vẫn căng.", "Thấp, nắm đấm bị xích ở tiền cảnh, đẩy chậm",
    "hard cut, low angle, his chained right fist large in the foreground. ACTION: dust drifts off; the dog, on one knee, pulls the fist up against the chain, links creaking, and slowly lifts his calm eyes toward the sun; the chain stays taut to the RIGHT edge. CAMERA: slow push in. FX: drifting dust and falling pebbles."),
  ],
  snd="SOUND: hard metal clank and cloth snap at 0s; grinding creaking iron at 1s; fast rattling along the chain then cracking asphalt at 2s; deep whoosh at 3.5s; huge ground impact and rubble at 4.7s; falling pebbles, low wind and creaking chain at 6s."),
}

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
    for canh, p in P.items():
        giay = p['nhip'][-1][1]
        assert all(a[1] == b[0] for a, b in zip(p['nhip'], p['nhip'][1:])), 'mốc giây hở'
        en = (f"[GLOBAL VISUAL DIRECTION]\n@image_1 is the first frame: follow its exact art style, colours and characters. {giay:g}-second " + LOOK + "\nSCREEN DIRECTION: " + p['map']
              + "\n\n[CHARACTER LOCK] (copy exactly from @image_1; only these two characters)\n" + '\n'.join(p['lock'])
              + "\n\n[TIMESTAMPED CHOREOGRAPHY]\n" + '\n'.join(f"{a:.1f}–{b:.1f}s: {e}" for a, b, _, _, e in p['nhip'])
              + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + ' ' + EXC + '\n')
        print(p['so'], len(en), 'ký tự ·', len(p['nhip']), 'nhịp /', giay, 's · $%.2f' % (giay * .049)); assert len(en) <= MAX, 'quá dài'
        open(f"{D}/{p['so']}.en.txt", 'w', encoding='utf-8').write(en)
        row = {'so': p['so'], 'ten': p['ten'], 'giay': giay, 'keys': ['dau-moi'], 'model': 'Kling 4.5 · nháp 480p', 'usd': round(giay * .049, 2), 'tt': 'cho', 'cau_en': en,
               'tl': [{'tu': a, 'den': b, 'ke': k, 'may': m} for a, b, k, m, _ in p['nhip']]}
        if os.path.exists(f"{D}/{p['so']}.mp4"): row.update(video='clip-moi', tt='dang')
        f = f"{D}/{p['so']}.lab.json"; json.dump([row], open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        if '--thu' in sys.argv: continue
        lab('hoc', canh, p['hoc'])
        if '--anh' in sys.argv: lab('dua', canh, 'dau-moi', f"{D}/{p['dau']}", '--ten', 'Khung đầu ' + p['so'])
        lab('kehoach', canh, f)
