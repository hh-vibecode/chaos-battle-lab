# Cảnh 2C "Chaos áp đảo Depressed" (kịch bản: Depressed vừa giơ tay ra chiêu đã bị đấm gãy, 8–10 cú liên tiếp; Chud quăng xích cứu,
# bị Chaos nắm xích quật bay; Depressed bị nện dính chặt xuống đất). Làm như 1F-2 / 1G (note cach-lam-phim mục 3c):
# mỗi phần 1 clip Kling 4.5, ≤2 nhân vật, ảnh đầu GPT cinematic, KHÔNG ảnh cuối, 8 nhịp nhanh, tiếng hiệu ứng, không nhạc.
# Chất NỐI TIẾP 2B (anh đã duyệt): manga đen trắng xám, chỉ 2 màu nhấn TÍM (mắt + phép của mèo) và ĐỎ (mây trên áo choàng, vệt đỏ rơi như mưa).
#   C1  Chaos ↔ Depressed: bẻ gãy tay đang ra chiêu → 10 cú liên tiếp → túm cổ áo nhấc bổng (10s)
#   C2  Chaos ↔ Chud: xích quăng tới quấn tay Chaos → Chaos giật xích, quật Chud bay xuyên nhà (8s)
#   C3  Chaos ↔ Depressed: quay lại, nện Depressed dính chặt xuống đất, hố nứt toác (8s)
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
CHUD = ("- THE MAN WITH THE CHAIN: a young man with short spiky dark hair and thin rectangular glasses, gritted teeth, long black high-collared cloak with red clouds "
        "over a dark t-shirt, dark baggy trousers, sandals; he holds a long heavy iron chain.")
SET = "SETTING: a ruined city street of smashed concrete buildings, rubble, dust, pale grey sky. Only these two characters."
EXC_SND = "Sound effects only. No background music, no music, no voice, no dialogue, no singing."
EXC = "EXCLUDE: no colour except purple and red, no 3D, no photoreal texture, no text, no subtitles, no speech bubbles, no extra characters, no face change."

PH = {}
PH['C1'] = dict(ten='Bẻ gãy tay đang ra chiêu → 10 cú liên tiếp → túm cổ áo nhấc bổng', giay=10, dau='dau-c1',
  hai="the cat is WEST (screen-left), the beast is EAST (screen-right), facing each other.",
  lock=[BEAST, CAT], beats="""0.0–1.0s: exactly @image_1, instantly moving: the cat thrusts his paw and a purple ring of light flares in front of it; the beast's fist is ALREADY swinging. CAMERA: fast push in.
1.0–2.0s: hard cut, close-up. ACTION: the black fist smashes straight through the purple ring and into the cat's raised forearm; the ring shatters into purple glass shards, the arm bends the wrong way; a 2-frame black-white negative flash with red crack lines. CAMERA: violent shake.
2.0–2.8s: hard cut, extreme close-up of the cat's face. ACTION: his tired eyes snap wide open, the purple ringed pupils shrink in shock. CAMERA: still, tiny zoom in.
2.8–4.0s: hard cut, wide side view on the axis. ACTION: the beast blurs forward in under 0.2 seconds and buries a fist in the cat's stomach; the cat folds around the fist, a ring shockwave of dust blasts out, the wall behind explodes outward. CAMERA: whip pan then hold.
4.0–5.5s: one continuous medium shot on the same axis. ACTION: a flurry of 5 punches in 1.5 seconds, fists in black afterimages: face from the left, face from the right, chest, chest, jaw; the cat's head snaps side to side, each hit a white starburst with a red edge. CAMERA: shakes on every hit.
5.5–6.5s: hard cut, very low angle. ACTION: an uppercut lifts the cat high into the air, cloak flaring, rubble flying up with him. CAMERA: tilt up fast.
6.5–8.0s: hard cut, mid-air. ACTION: the beast is already above him and hammers him with two heavy blows, speed lines, smears, the cat spins. CAMERA: rotates with the spin.
8.0–10.0s: hard cut, medium shot, beast on the right three-quarters, cat on the left. ACTION: the beast catches the limp cat by the cloak collar with one clawed hand and holds him up at arm's length, the cat's broken arm dangling; red streaks fall, dust settles, the beast's glowing eyes and slight grin. CAMERA: slow push in, hold.""",
  snd="SOUND: purple ring hum at 0s; glass shatter + bone crack at 1s; sharp gasp-less silence at 2s; deep body blow + wall blast at 2.8s; rapid heavy punch impacts at 4s; whoosh + upward blast at 5.5s; two heavy thuds at 6.5s; cloth grab + low wind at 8s.")
PH['C2'] = dict(ten='Xích quăng tới quấn tay → giật xích, quật Chud bay xuyên nhà', giay=8, dau='dau-c2',
  hai="the beast is WEST (screen-left) in the street, the man with the chain is EAST (screen-right) on a broken rooftop.",
  lock=[BEAST, CHUD], beats="""0.0–1.0s: exactly @image_1, instantly moving: the man hurls the iron chain; it whips through the air toward the beast. CAMERA: fast pan along the chain.
1.0–2.0s: hard cut, close-up. ACTION: the chain wraps three times around the beast's thick black forearm and snaps tight, sparks. CAMERA: still, sharp zoom in.
2.0–3.0s: hard cut, close-up of the man's face, glasses glinting. ACTION: he pulls with all his strength, teeth gritted, sweat. CAMERA: slight shake.
3.0–4.0s: hard cut, close-up of the beast's face in profile. ACTION: he slowly turns his glowing eyes toward the man, completely unmoved, a slight grin. CAMERA: slow push in.
4.0–5.0s: hard cut, wide side view. ACTION: the beast yanks the chain once; the man is ripped off the rooftop and flies toward him like a ragdoll in under half a second. CAMERA: whip pan.
5.0–6.0s: hard cut, wide low angle. ACTION: the beast swings the chain in a huge arc over his head and smashes the man into the ground, then whips him sideways. CAMERA: follows the arc, shakes on impact.
6.0–8.0s: hard cut, ONE still wide shot of a single tall building against a plain grey sky. ACTION: the man is shot straight through the building: a clean round hole bigger than his body, chunks burst out of both sides, the building still stands upright for a beat; then, one beat late, it snaps exactly at the hole and the upper block tilts and falls in one piece, debris flying. CAMERA: completely still.""",
  snd="SOUND: chain whipping through air at 0s; chain clank tightening at 1s; strained grunt-less creak of metal at 2s; low rumble at 3s; violent chain yank at 4s; heavy ground slam + concrete burst at 5s; building pierced crack at 6s, delayed groan and collapse at 7s.")
PH['C3'] = dict(ten='Quay lại nện Depressed dính chặt xuống đất', giay=8, dau='dau-c3',
  hai="the beast stands over the cat, the camera looks down from above; side views: the beast EAST (screen-right), the cat WEST (screen-left).",
  lock=[BEAST, CAT], beats="""0.0–1.0s: exactly @image_1, instantly moving: the beast lifts the limp cat high by the collar. CAMERA: low angle, slow tilt up.
1.0–2.0s: hard cut, close-up of the cat's face. ACTION: his purple eyes flicker weakly, half-closed. CAMERA: still.
2.0–3.0s: hard cut, wide side view. ACTION: the beast slams the cat down into the street with one arm in under 0.3 seconds; the ground caves in, a crater opens, cracks race outward. CAMERA: violent shake.
3.0–4.5s: hard cut, top-down bird's-eye view. ACTION: the cat is pressed flat in the centre of a deep crater by the beast's clawed hand; the crater keeps sinking, slabs tilt up around it. CAMERA: slow pull up.
4.5–6.0s: hard cut, worm's-eye view from ground level. ACTION: a column of dust and debris rises around the beast's silhouette, red streaks falling through it. CAMERA: still.
6.0–8.0s: hard cut, medium high angle. ACTION: the beast keeps his hand on the cat's chest, pinning him into the ground; the cat cannot move, only his purple eyes stare up; dust drifts down. CAMERA: slow push in, hold.""",
  snd="SOUND: cloth strain + low wind at 0s; faint purple hum fading at 1s; massive ground slam + rock crack at 2s; deep rumble of collapsing ground at 3s; debris rain at 4.5s; heavy breathing-less silence with settling dust at 6s.")

kh = []
for k, p in PH.items():
    en = (glob(p['giay'], p['hai']) + "[CHARACTER LOCK] (copy exactly from @image_1, never redesign)\n" + "\n".join(p['lock']) + "\n" + SET + "\n\n"
          + "[TIMESTAMPED CHOREOGRAPHY]\n" + p['beats'] + "\n\n[SOUND & EXCLUSION]\n" + p['snd'] + " " + EXC_SND + "\n" + EXC + "\n")
    print(k, len(en))
    assert len(en) <= MAX, f'{k} quá dài {len(en)}'
    open(f'{D}/{k}.en.txt', 'w', encoding='utf-8').write(en)
    row = {'so': f'2C-{k}', 'ten': p['ten'], 'giay': p['giay'], 'nhip': 'nhịp 24 hình/giây', 'keys': [p['dau']],
           'model': 'Kling 4.5 · nháp 480p · chỉ ảnh đầu', 'usd': round(p['giay'] * 0.049, 2), 'cau_en': en, 'tt': 'xong' if k in XONG else 'cho',
           'ghi': 'Nối tiếp 2B: manga đen trắng, chỉ tím + đỏ. ≤2 nhân vật. Không ảnh cuối, Kling tự diễn.'}
    if k in XONG: row['video'] = f'clip-{k.lower()}'
    kh.append(row)
json.dump(kh, open(os.path.join(ROOT, 'out', 'fin2-1fg', 'kh_f2-2c.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
