# Final Part 2 — 18 KEY cảnh 1G (Gigachad chắn tia → biến Titan → đỡ tia), vẽ bằng GPT 2 lượt (anh chốt 17/12/2026: dùng GPT, không Nano).
# Gộp 3 script nháp của phiên Windows 17/12 (run.py / run2.py / run3.py). Note việc dở: docs/notes/viec-do-17-12-key-1g.md
#
#   python3 tools/anime2d/fin2_1g_keys.py a 13 14 15        # LƯỢT 1 (vẽ mới, GHI ĐÈ <k>-a.png) — cũng dùng để VẼ LẠI 08, 10
#   python3 tools/anime2d/fin2_1g_keys.py b 00 01 02 …      # LƯỢT 2 (sửa) từ <k>-a.png → <k>-b.png ; thiếu -a.png thì lấy bản lượt 1 trong repo (ref/fin2/1g_l1/)
#   python3 tools/anime2d/fin2_1g_keys.py sheet [a|b]        # bảng xem → out/review/titan/1g/sheet-<a|b>.jpg
#   (không ghi số key = tất cả). Chạy 3 ảnh song song, ~1–2 phút / ảnh, $0 (gói ChatGPT qua Codex: tools/x/gpt-image.sh).
# Windows: PYTHONUTF8=1 D:/tools/rea-video/.venv/Scripts/python.exe tools/anime2d/fin2_1g_keys.py …   Mac: python3 (cần Pillow + codex đã login).
import os, sys, shutil, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont

R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')) + '/'
F = R + 'tools/anime2d/ref/fin2/'
W = R + 'out/fin2-1g/'          # nháp (out/ đã gitignore)
L1 = F + '1g_l1/'               # bản lượt 1 đã vẽ trên Windows 17/12 (00–12)
os.makedirs(W, exist_ok=True)

# ảnh mẫu: tên → file trong ref/fin2 (đổi sang png vào W cho codex đọc)
REF = {'mau_giga': 'mau_giga.webp', 'mau_titan': 'mau_titan.webp', 'chill': 'chill_xich_1g.webp',
       'key1ef_07': 'key1ef_07.webp', 'sach': 'key1g_tach_gpt.webp'}
def ref(n):
    p = W + n + '.png'
    if not os.path.exists(p): Image.open(F + REF[n]).convert('RGB').save(p)
    return p

D = {'mau_giga': "GIGACHAD: muscular man, bare chest, short dark swept hair, short beard, strong jaw, dark trousers, black boots, strictly black, white and grey even in red light.",
     'mau_titan': "THE TITAN: the same man as a skinless giant hundreds of meters tall, dark blood red raw muscle, a few wide pale tendon bands, short brown hair and beard, two arms, two legs. Hot white steam always pours off him. Hips always hidden by steam or shadow.",
     'chill': "CHILL GUY: small cartoon dog, tan head, big black nose, two ears, grey sweater, pale blue jeans, red sneakers, both arms stretched wide by two long iron chains. His face is ALWAYS calm and relaxed: half-lidded sleepy eyes, a small closed-mouth smirk, no teeth, never angry, never shouting."}
BEAM = " THE BEAM: one gigantic energy beam as thick as a city block, white-hot core with pale lavender, long torn black ink streaks, blood red edge, simple shock rings. Never pink or magenta."
g, t, c = 'mau_giga', 'mau_titan', 'chill'

# key: (nhân vật, SHOT, ý chính). 00–12 đã có lượt 1 (17/12). 13–16, 18 CHƯA vẽ. (Không có 17.)
J = {
'00': ([], "ant's-eye view from the cracked street: the beam comes straight down the avenue toward the camera from the far right, already swallowing the buildings on both sides: the near towers are dark silhouettes breaking apart against pure white light, roofs and slabs are ripped off and fly toward the lens, one overturned car in the near foreground is lifted off the ground." + BEAM, "the beam eats the city, the scale is terrifying."),
'01': ([g], "EXTREME CLOSE-UP, camera lying on the asphalt: the sole and toe of one huge black combat boot slams down right in front of the lens, filling two thirds of the frame from the upper right, the road bursts like broken glass, slabs and white road paint pieces jump up toward the camera, dust ring. Behind the boot, out of focus, the red street and a blinding white light from the right edge.", "the boot sole has simple big treads, the impact is violent."),
'02': ([g, c], "from low behind Chill Guy, over his shoulder: his big head, ears and the two taut chains are dark in the left foreground. In front of him in the middle of the street stands Gigachad with his back to us, legs wide, skidding to a stop with dust at his heels, arms loose. Beyond him the whole end of the street is one colossal wall of white beam light rushing at them, buildings on both sides dissolve in it, slabs fly past the camera. Gigachad is a black silhouette with a thin white rim." + BEAM, "the wall of light is terrifyingly large, the two figures small but clear."),
'03': ([g], "EXTREME CLOSE-UP of only Gigachad's eyes and brows, tilted, filling the frame like a strip: cold, relaxed, half closed eyes looking to the right. In each iris the white beam is reflected as a burning line. The shadow of his hair crosses his brow, hard white light from the right, flakes of ash and small stones float past, red sky blurred behind.", "the calm in the eyes is the whole shot."),
'04': ([g], "CLOSE-UP from slightly below, strongly tilted: Gigachad in profile facing right slowly raises his own hand in front of his mouth, knuckles near his lips, the forearm in strong perspective comes toward the camera in the right foreground. Calm face. Behind him the red storm sky starts to spin into a dark vortex, ruins and floating slabs, white light from the right.", "his hand is clearly in front of the mouth, forearm big in the foreground."),
'05': ([g], "MACRO CLOSE-UP: only a clenched fist, huge knuckles in perspective, grey skin. The first golden yellow lightning sparks crawl over the knuckles and jump into the air, three thin branches, small stones start to float upward around the fist. Dark red street out of focus behind.", "only three clear lightning branches, golden yellow with white core."),
'06': ([c], "very high view straight down the street from the storm clouds: the cloud vortex opens like an eye in the foreground around the frame, and ONE colossal jagged golden lightning pillar, thick as a building, crashes down on the middle of the street far below, a ring of white light and dust races outward over the city blocks, roofs lift off. Far below beside the strike one tiny dog figure with two chains. No man visible, he is inside the light.", "the pillar of lightning is gigantic, golden yellow with white core, the city below in deep perspective."),
'07': ([t], "CLOSE-UP of scale: a gigantic half-formed hand comes out of boiling steam and grips the roof of a ruined apartment block, crushing it like bread. The fingertips are still bare pale bone, dark red muscle strands are racing up over the bones from the wrist. Windows burst, slabs fall toward the camera, golden lightning crackles on the bones. ONLY the hand and forearm are visible, the rest of the body is completely hidden in steam: no head, no face, no chest. Fingers are bare bones up to the second knuckle.", "five fingers, bones simple and big, muscle wraps up to the second knuckle."),
'08': ([t], "extreme ant's-eye view from the street with curved wide-angle distortion: a gigantic rib cage and spine arch over the whole street like the roof of a cathedral, steam pours through the ribs, dark red muscle sheets are growing over the left side, far above between the clouds the dark shape of the head looks down. Buildings left and right are only as tall as the lowest ribs. An overturned car and slabs in the near foreground, golden lightning around the spine.", "ribs are few, clean and monumental; scale is insane."),
'09': ([t], "EXTREME CLOSE-UP, tilted three-quarter face of the forming giant filling the frame: the left half already has dark red muscle, beard and brow, the right half is still a clean pale skull. In the dark eye socket a white light has just switched on. Steam streams past, golden lightning on the cheekbone, red sky behind.", "the two halves are clear at first sight, the eye light is the focus."),
'10': ([t], "FULL REVEAL: worm's-eye view from far down the street: the finished Titan rises behind the ruins, seen from the feet up in strong perspective, dark cloud bands cross his chest, his head is above the storm, steam explodes from his shoulders and back in huge torn trails. Towers reach only his ankles. Low sun behind him, so he is a huge dark red shape with a burning rim. Broken slabs and a leaning street lamp in the near foreground.", "he looks hundreds of meters tall, standing in three-quarter view turned to the right, not stiff."),
'11': ([t], "CLOSE-UP at street level: the Titan's gigantic bare heel and foot digs backward into the avenue, the whole road folds up into a wave of asphalt behind the heel, cars and lamps are thrown into the air, buildings tilt. Only foot and ankle visible, steam pouring down the leg. Hard white light from the right.", "foot is dark red muscle with a few wide pale tendons, cars tiny for scale."),
'12': ([t], "extreme foreshortening straight at the lens: the Titan thrusts BOTH OPEN PALMS toward the camera, the two giant palms fill the left and right foreground, all lines of the arms run back to his face small in the gap between the hands: bearded, focused, eyes shining white. Steam rips backward, red storm sky with ring-shaped clouds behind him, debris sucked toward the camera.", "each palm has five correct fingers, thumbs toward the middle, the face between the hands is sharp."),
'13': ([t], "IMPACT, side view, dynamic tilt: the beam from the RIGHT slams into the Titan's two straight arms at the left. At his palms the light is crushed into a vertical burning white disc, splashes of white fire curl up and down around his hands, two shock rings tear the clouds and the roofs away. He is pushed back, shoulders low, head between the arms. City and ruins far below are lit white on one side, slabs in the foreground." + BEAM, "both arms straight, the disc of light at the palms is violent, nothing passes through his hands."),
'14': ([t], "MACRO CLOSE-UP from behind his hands: two gigantic trembling hands side by side as dark red silhouettes against pure white light, blades of light break through between the fingers toward the camera, the edges of the fingers burn and turn into flat grey ash flakes flying at us, steam.", "fingers are big clear shapes, light blades between them."),
'15': ([t], "EXTREME CLOSE-UP of the lower half of the Titan's face in profile facing right: beard, clenched teeth, and the corner of the mouth pulls up into a small confident grin. White light burns on the edge of the nose and lip, steam escapes between the teeth, ash flakes pass by, red sky behind.", "the grin is calm and proud."),
'16': ([c], "EXTREME CLOSE-UP of Chill Guy's face in three-quarter view turned to the right and looking up, his face calm and unbothered, half-lidded relaxed eye, a tiny closed-mouth smirk, no teeth: in the eye we see the small reflection of a giant figure with stretched arms against white light. One side of the face is white from the light, the other side in deep warm shadow, one blurred chain crosses the foreground.", "his eye with the reflection is the focus, quiet awe."),
'18': ([t, c], "ground level from low behind tiny Chill Guy: he stands in the lower centre-left, chained, looking up. In front of him the two gigantic heels and calves of the Titan rise like two towers out of the top of the frame. On the far left and far right two colossal walls of white beam roar past toward the camera and rip the buildings away, slabs fly outward. Only the dark wedge of street between the heels is calm and untouched, with floating dust." + BEAM, "the contrast: hell on both sides, silence in the middle. Legs visible only up to the knees."),
}
ZOOM = {'01', '03', '04', '05', '07', '09', '11', '14', '15', '16'}

# VẼ LẠI 17/12 tối: 08 (anh: "cảnh biến thân 2 hơi fail, làm lại cho gọn hơn" — mảng cơ đỏ to lù bên trái rối mắt)
# và 10 (Claude soi: đứng giữa khung, nhìn thẳng, cứng = phạm luật key). Lượt 1 cũ của 2 key này bỏ.
J['08'] = ([t], "extreme ant's-eye view from the street, wide-angle: out of a colossal tower of boiling white steam in the middle of the avenue a gigantic spine and about six pairs of clean pale ribs shoot up past the rooftops and arch over the street like the bones of a cathedral. The ribs are still bare bone, only the lowest ribs already have a few dark red muscle strands climbing up. No head yet, no arms: the top disappears into the storm clouds. The ruined buildings on both sides only reach the lowest ribs. An overturned car and two slabs in the near foreground. Two thin golden lightning branches crawl up the spine.",
            "few ribs, big clean bone shapes, the steam is three or four big masses. No muscle sheets, no flaps, nothing busy.")
J['10'] = ([t], "FULL REVEAL, worm's-eye view from far down the street, camera tilted: the finished Titan stands in the LEFT two thirds of the frame in three-quarter view turned to the right, one shoulder forward, fists low, his chest and head high above the storm clouds, steam exploding from his shoulders and back in huge torn trails. Towers reach only his ankles. Low sun behind him, so he is a huge dark red shape with a burning rim on one side. Broken slabs and a leaning street lamp in the near right foreground.",
            "not centred, not symmetric, not stiff; he looks hundreds of meters tall; hips hidden in steam.")

def A(k):  # câu lệnh LƯỢT 1 (bản 17/12 chiều, sau khi anh sửa luật: nền GIÀU, thân ít nét)
    chars, s, _ = J[k]
    bg = ("This is a ZOOM shot: only the subject is detailed. The background is just two or three big soft out-of-focus color shapes of red sky and dark purple city, no drawn detail in it, at most six floating stones." if k in ZOOM else
          "This is a WIDE shot: the world is fully designed and convincing, with clear foreground, middle ground and far background. Put the detail where the eye should look and let the rest be calm big shapes.")
    return ("NEW COMPOSITION IS REQUESTED. One finished key frame of a big-budget TV action anime by Madhouse / MAPPA. The last two reference images are finished frames of the SAME film: from the FIRST of them take the world (blood red storm sky, low sun at the end of a wide ruined street, purple concrete ruins, slabs in the foreground), from the SECOND take the clean finish (economy of line, big flat shapes, how light, steam and city blocks are painted). Do not copy their compositions, do not draw the black monster.\n"
            + ("CHARACTERS, exactly the design and the colors of the references: " + ' '.join(D[x] for x in chars) + "\n" if chars else "No characters in this shot.\n")
            + "\nSHOT: " + s + "\n\n" + bg +
            "\nECONOMY OF LINE IN THE WHOLE FRAME, characters AND background: every line has a purpose. Sky: four or five big sweeping cloud masses with clean edges, never hundreds of small flecks. Ruins: clean solid dark blocks with a few window holes. Road: a few big cracks, not a web. Debris: eight to twelve stones of very different sizes. Dust and steam: big simple rolling masses in two flat tones. Bodies: big shadow shapes, few muscle lines, no hatching.\n"
            "Directed by a master anime action director: bold asymmetrical composition, extreme angle, dramatic perspective, one hard light direction, long black shadows. Deep painted background, flat 2-tone cel characters, thin confident ink line. Palette black, blood red, dark purple, cold white light. NOT 3D, NOT a photo, no pink haze, no neon, no random lightning, no glow particles, no text, no border, no split panels, no extra characters. Wide cinematic 16:9.")

# LƯỢT 2: theo prompts/CAU-LENH-CHINH.md mục B + C (câu Titan + khói chép từ mẫu đạt)
CF = {g: "GIGACHAD exactly like his image: strictly black, white and grey even in red light, short dark swept hair, short beard. One flat grey shadow tone, one light tone, thin white rim light, only the few muscle lines that matter, no hatching.",
      t: "THE GIANT must be the skinless giant of his image, dark blood red raw muscle, not a naked man with skin. One flat dark red shadow tone over most of the body, one brighter red tone on the lit side, thin white rim light. Only a few wide pale tendon bands, no thin muscle fibers, no web of lines. His body is boiling hot: thick white-grey steam bursts off him in big simple rolling masses with soft edges and only two flat tones. Hips hidden by steam or shadow.",
      c: "CHILL GUY exactly like his image: tan dog head, big black nose, two tall ears, grey sweater, pale blue jeans, red sneakers, iron chains wrapped around his body and legs like his image, both arms stretched wide to the sides and held by two taut iron chains. His face is calm and relaxed like his image: half-lidded sleepy eyes, small closed-mouth smirk, no teeth showing, not angry, his fur stays tan, not orange."}
FIX = {'00': "THE BEAM: whiter core with soft pale lavender inside, a few sharp torn black ink streaks, soft blood red edge glow. The buildings it swallows break into big dark clean pieces.",
       '01': "The road bursts in a few big slabs, not many small chips.",
       '02': "Chill Guy's arms are stretched wide to the left and right, pulled by the two taut chains. The wall of beam light is larger and whiter.",
       '03': "The beam reflection in each iris is one thin burning white line.",
       '04': "His knuckles are clearly in front of his lips, calm half closed eyes.",
       '06': "Keep ONE single golden lightning pillar, no other lightning.",
       '07': "From the wrist up to the middle knuckles dark red muscle strands wrap the bones, the last two segments of every finger are still bare pale bone, five fingers. The building is purple concrete.",
       '09': "Left half dark red muscle with beard, right half clean pale skull, one white light in the eye socket.",
       '11': "Five toes.",
       '12': "Each palm has five correct fingers, thumbs pointing toward the middle.",
       '13': "BOTH of his arms are clearly visible, both stretched straight forward side by side, the two open hands together at the burning white disc. Remove the long spiral ribbon of steam.",
       '16': "His eye is calm and half-lidded, the reflection of the giant with stretched arms is clear inside it.",
       '18': "Chill Guy stands in the calm dark wedge of street between the two heels, small, looking up, face calm."}
def B(k):
    chars, _, fx = J[k]
    n = [CF[x] for x in chars] + [fx + ' ' + FIX.get(k, ''),
         "Remove clutter: tiny cloud flecks merge into a few big clean cloud masses, no web of small cracks, at most twelve flying chunks, no sparks, no glow particles.",
         "The background stays as rich and deep as it is: layered red storm clouds, purple ruins, foreground slabs, smoke. Light from the beam or the lightning really hits everything: bright edges toward it, long black shadows away from it."]
    return ("EDIT of image 1, a finished key frame of a 2015 Madhouse TV anime episode. Keep the camera, the crop, the composition, the poses, the size of everything, the light direction and the flat cel paint exactly as they are: a close-up stays the same close-up. "
            + ("The next image(s) are the exact character designs. " if chars else "") + "Change only these things.\n"
            + '\n'.join(f"{i+1}. {s.strip()}" for i, s in enumerate(n))
            + "\nDo not add anything else. No extra lines, no extra objects, no extra body parts, no text. Wide 16:9.")

BASH = next((b for b in ('C:/Program Files/Git/bin/bash.exe', 'D:/Program Files/Git/bin/bash.exe') if os.path.exists(b)), 'bash')
def gpt(p, out, refs):
    a = [BASH, R + 'tools/x/gpt-image.sh', p, out]
    for r in refs: a += ['--ref', r]
    r = subprocess.run(a + ['--size', '1536x864'], capture_output=True, text=True, encoding='utf-8', errors='replace')
    print(os.path.basename(out), 'OK' if r.returncode == 0 else 'LOI', ((r.stderr or '') + (r.stdout or ''))[-200:].strip() if r.returncode else '', flush=True)
    return r.returncode == 0

def pass_a(k):
    chars = J[k][0]
    gpt(A(k), W + k + '-a.png', [ref(x) for x in chars] + [ref('key1ef_07'), ref('sach')])
def pass_b(k):
    a = W + k + '-a.png'
    if not os.path.exists(a) and os.path.exists(L1 + '1g_' + k + '.webp'): Image.open(L1 + '1g_' + k + '.webp').convert('RGB').save(a)
    if not os.path.exists(a): print(k, 'chua co luot 1 -> chay "a ' + k + '" truoc'); return
    gpt(B(k), W + k + '-b.png', [a] + [ref(x) for x in J[k][0]])

def sheet(s):
    ks = [k for k in sorted(J) if os.path.exists(W + k + '-' + s + '.png')]
    w, h = 640, 360; cols = 4; rows = (len(ks) + cols - 1) // cols
    im = Image.new('RGB', (w * cols, (h + 30) * rows), (20, 20, 20)); d = ImageDraw.Draw(im)
    try: f = ImageFont.truetype('arialbd.ttf', 24)
    except Exception: f = ImageFont.load_default()
    for i, k in enumerate(ks):
        x, y = (i % cols) * w, (i // cols) * (h + 30)
        im.paste(Image.open(W + k + '-' + s + '.png').convert('RGB').resize((w, h)), (x, y + 30)); d.text((x + 8, y + 2), k, fill='white', font=f)
    o = R + 'out/review/titan/1g/'; os.makedirs(o, exist_ok=True); im.save(o + 'sheet-' + s + '.jpg', quality=85); print(o + 'sheet-' + s + '.jpg')

if __name__ == '__main__':
    mode, keys = (sys.argv[1] if len(sys.argv) > 1 else ''), sys.argv[2:]
    if mode == 'sheet': sheet(keys[0] if keys else 'b')
    elif mode in ('a', 'b'):
        keys = keys or sorted(J)
        with ThreadPoolExecutor(3) as ex: list(ex.map(pass_a if mode == 'a' else pass_b, keys))
    elif mode == 'print':  # xem câu lệnh: print a 08 / print b 07
        for k in keys[1:]: print((A if keys[0] == 'a' else B)(k), '\n')
    else: print(__doc__ or open(__file__, encoding='utf-8').read().split('import os')[0])
