#!/usr/bin/env python3
# Vẽ 31 key MÀU nét manga cho 1F + 1G (anh 18/12): chia nhỏ 17 đoạn, mỗi đoạn 1 hành động, trục máy nhất quán.
#   python3 ve2.py            -> vẽ mọi key chưa có (3 ảnh song song, key cuối chờ key đầu cùng đoạn)
#   python3 ve2.py n04 n05    -> vẽ lại đúng các key này
import os, sys, subprocess, time, threading
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))   # Mac + Windows
D = ROOT + '/out/fin2-1fg'; O = D + '/key2'; M = D + '/mau'; K = D + '/key'
os.makedirs(O, exist_ok=True)
COL = D + '/clip/1f-1-dau.png'        # khung cuối clip 1E = chuẩn màu
DUYET = D + '/ref_tach_duyet.jpg'     # key tia rách anh duyệt (bố cục)
RAGE = ROOT + '/assets/avatars/gigachad/rageAvatarUrl.webp'
NV = {
 'friend': (M + '/friend.png', 'model sheet of THE BLACK MONSTER (flat pitch-black silhouette, two pointed ears, NO eyes, two white jagged grins stacked, five thick legs, no arms, thin blood-red rim; gigantic, taller than the clouds)'),
 'chill': (M + '/chill_xich.png', 'model sheet of THE DOG (tan head, long blunt snout, big black nose, two tall ears, grey sweater, pale blue jeans, red sneakers, iron chains pulling both arms out to the sides; tall slim body, head only one third of his height, NOT chibi)'),
 'giga': (M + '/giga.png', 'model sheet of THE MAN (very muscular, bare chest, short dark swept-back hair, short dark beard, dark jeans, black boots; black, white and grey only)'),
 'gigato': (M + '/giga_to.png', 'model sheet of THE COLOSSUS (the same man grown taller than the clouds: upper body HUGELY swollen — gigantic shoulders, chest and arms — a SMALL head sitting low between the shoulders, normal grey skin, dark jeans, black boots, white steam from the shoulders; never red, never skinless)'),
 'xuong': (M + '/giga_xuong.png', 'model sheet of THE GIANT SKELETON (bone frame of the colossus)'),
 'co': (M + '/giga_co.png', 'model sheet of THE RAW-MUSCLE GIANT (skinless blood-red muscle, pale cream tendon bands, same swollen proportions)'),
}
STYLE = ("STYLE: one wide 16:9 anime key frame drawn in Japanese seinen MANGA ink style — bold brush ink outlines with varying weight, hatching and screentone texture in the shadows, "
 "big solid black masses, very high contrast — but FULLY COLOURED like a TV anime frame, with exactly the palette of the colour reference: blood-red sky with black clouds, dark purple and "
 "violet-grey ruined city and road, deep black shadows, white highlights. The beam is a blinding white core with pale lavender inside, long black ink streaks and a blood-red glowing edge "
 "(never pink, never blue). Copy every character EXACTLY from its model sheet: same face, same proportions, same clothes, same colours; count the limbs. Bold camera angle, foreground "
 "depth, asymmetric framing, never the main subject dead centre facing the camera. No panel borders, no text, no speech bubbles, no sound-effect letters, no extra characters.")
AXIS = ("SETTING + SCREEN DIRECTION (keep it consistent): a long straight cracked avenue with a dashed centre line through a ruined city. The black monster stands at the far NORTH end of the "
 "avenue; its beam travels down the avenue toward the SOUTH.")
SIDE = "Side view from the EAST: NORTH is screen-LEFT, the avenue runs HORIZONTALLY across the frame from left to right (not into the depth), the monster is on the left and the beam travels along the avenue from LEFT to RIGHT."
BACK = "The camera is SOUTH of the dog, looking NORTH up the avenue: the beam comes TOWARD the camera."
# id, nhân vật, ảnh bố cục (hoặc None), key đầu cùng đoạn (key cuối vẽ TỪ nó), câu tả
KEYS = [
 ('n01', ['friend'], K + '/k01.png', None, "EXTREME close-up, front view from the south: the monster's enormous head lowered toward the camera, filling the frame and cut by the frame edges; its two grins part and ONE tiny blinding white point of compressed energy hangs between the jaws, thin purple-white rays converging INTO it. Nothing has been fired yet: NO beam, no ray going out. Same layout as the composition reference, but in full colour."),
 ('n02', ['friend'], None, None, f"{SIDE} Close side view of the monster's huge head in profile on the LEFT third, facing RIGHT, jaws wide open, a blinding white ball of energy swelling INSIDE its mouth, purple lightning crawling around it, the red sky behind. The beam has NOT been fired yet: nothing comes out of the mouth, the right half of the frame is empty sky and ruined skyline."),
 ('n03', ['friend'], None, 'n02', f"{SIDE} SAME camera and framing as the start key: a colossal beam now BLASTS out of the monster's mouth toward the RIGHT, widening like a cone and leaving the frame on the right, ring-shaped shockwaves at the mouth, the monster's head jolted back by the recoil, rubble blown away."),
 ('n04', [], None, None, f"{SIDE} High aerial side view over a long row of ruined buildings along the avenue: only the HEAD of the cone-shaped beam is visible, just entering from the LEFT edge of the frame, ring shockwaves around it; the monster itself is off-screen to the left. The buildings on the right two thirds are still standing intact, nothing hit yet."),
 ('n05', [], None, 'n04', f"{SIDE} SAME camera and framing as the start key: the beam has torn all the way across to the RIGHT edge; every building along its path is disintegrating — walls peeling off, chunks and fire columns flying outward, a ground-cracking shockwave ring."),
 ('n06', ['chill'], K + '/k03.png', None, f"{BACK} Over-the-shoulder from just behind the chained dog: only his right shoulder, ear and chained arm in the bottom-left corner foreground, cut by the frame; far away at the end of the avenue the beam is a bright point rushing closer, its light starting to glow on the road."),
 ('n07', ['chill'], K + '/k03.png', 'n06', f"{BACK} EXACTLY the same camera and framing as the start key — the dog is STILL only a shoulder, ear and chained arm cut by the bottom-left corner, NOT his full body: the wall of the beam now fills almost the whole frame, rushing at the camera, buildings on both sides of the avenue peeling away into it."),
 ('n08', [], None, None, f"{BACK} Camera lying on the asphalt in the middle of the avenue, looking north: cracked road in the near foreground, the harsh white beam light from far ahead throwing long shadows toward the camera, dust drifting."),
 ('n09', ['giga'], K + '/k04.png', 'n08', f"{BACK} SAME camera and framing as the start key: a huge black boot of the man has just slammed down in the near foreground, cracking the asphalt, debris jumping; only his boot and lower leg visible, coming down from the top of the frame."),
 ('n10', ['chill', 'giga'], None, None, f"{BACK} Low camera behind the chained dog (his back in the lower-left foreground, chains pulling his arms out to the sides). The muscular man is SLIDING in from the right on his boots, a long dust trail behind him, heading for the CENTRE LINE of the road a few metres AHEAD of the dog (further north, closer to the beam) — he is NOT beside the dog. The beam rushes at us down the avenue from the far end."),
 ('n11', ['chill', 'giga'], None, 'n10', f"{BACK} SAME camera and framing as the start key: the man now stands firm ON the centre line a few metres AHEAD of the dog — directly between the dog and the oncoming beam, NOT beside the dog — his back to the dog and to the camera, facing the beam, calm; his silhouette blocks the middle of the beam light and the light rims his body."),
 ('n12', ['giga'], K + '/k05.png', None, "EXTREME close-up of ONE eye of the man, front view (the beam is BEHIND the camera, never visible; only its white light falls on his face): calm, cold, half-lidded, the eyebrow and part of the beard, the rest of the face in black shadow; a small white streak of the beam reflected in the iris. In full colour."),
 ('n13', ['giga'], K + '/k05.png', 'n12', "SAME camera and framing as the start key: the beam's reflection in his iris has grown into a bright white-lavender streak with a red edge, the light on his face much stronger, his eye still perfectly calm."),
 ('n14', ['giga'], None, None, "Medium close-up, front three-quarter view. The camera stands between him and the far beam, so the monster AND the beam are BEHIND the camera and NOT visible at all; behind the man there is only the southern end of the avenue and the red sky with black clouds — NO sun (the setting sun is in the north, behind the camera); the beam's white light falls on his face from the front and his shadow falls behind him. The man's calm face lit by the white light, his right fist rising toward his mouth, black background with red light at the edges."),
 ('n15', ['giga'], None, 'n14', "SAME camera and framing as the start key: he has brought the side of his clenched fist to his mouth and sets his teeth against it — a calm, determined transformation ritual gesture, no blood, no wound — his eyes calm and cold."),
 ('n16', ['giga'], K + '/k07.png', None, "Extreme HIGH angle straight down over the avenue, NORTH at the TOP of the frame: the tiny figure of the man standing in the middle of the road, the beam's light flooding in from the TOP edge (north), black clouds gathering in the corners."),
 ('n17', [], K + '/k07.png', 'n16', "SAME camera and framing as the start key: a gigantic column of GOLDEN-YELLOW lightning strikes exactly where the man stood, blinding flash, branching bolts, rings of dust blasting across the rooftops. Golden yellow only for the lightning."),
 ('n18', ['xuong'], K + '/k08.png', None, f"{SIDE} The giant faces LEFT toward the beam. Street level, looking up: where the lightning struck, a huge column of white steam with dying golden sparks; ONE GIGANTIC skeletal arm bursts out of the steam reaching up past the rooftops — ONLY this one arm is visible; the rest of the skeleton is completely hidden inside the steam column (do NOT draw a second, separate skeleton). BEAM STATUS: the beam has NOT arrived yet — it is still far away to the north, only a white glow on the horizon; it touches nobody and nothing near the giant. The black monster is NOT visible in this frame."),
 ('n19', ['xuong'], K + '/k08.png', 'n18', "SAME camera and framing as the start key (side view, north = left, beam light coming from the LEFT): the gigantic skeletal hand has slammed down onto a rooftop and crushes it, concrete exploding, a few thin red muscle fibres starting to grow on the bones. BEAM STATUS: the beam has NOT arrived yet — it is still far away to the north, only a white glow on the horizon; it touches nobody and nothing near the giant. The black monster is NOT visible in this frame."),
 ('n20', ['xuong'], K + '/k09.png', None, f"{SIDE} Low worm's-eye SIDE view from the street: the giant SKELETON stands taller than the buildings inside rising steam, in profile facing LEFT toward the beam light, thick bones, a few red muscle shreds, leaning forward, framed on the right two thirds so the space in front of him (left) stays open; harsh white beam light comes from the LEFT and rims his front. BEAM STATUS: the beam has NOT arrived yet — it is still far away to the north, only a white glow on the horizon; it touches nobody and nothing near the giant. The black monster is NOT visible in this frame."),
 ('n21', ['co'], K + '/k09.png', 'n20', "SAME camera and framing as the start key (profile facing LEFT, beam light from the left): red muscle bundles and pale cream tendon bands have wrapped the whole skeleton, half of the face still bare skull, thick steam pouring off. BEAM STATUS: the beam has NOT arrived yet — it is still far away to the north, only a white glow on the horizon; it touches nobody and nothing near the giant. The black monster is NOT visible in this frame."),
 ('n22', ['gigato'], K + '/k09.png', 'n21', "SAME camera and framing as the start key (profile facing LEFT, beam light from the left): SAME profile pose facing LEFT toward the beam light (NOT turned to the camera); he has grown much bigger still — the ruined buildings now only reach his ANKLES; grey skin now covers everything — it is THE COLOSSUS exactly as his model sheet: hugely swollen shoulders, chest and arms, SMALL head with swept hair and beard, dark jeans, black boots, white steam from the shoulders. BEAM STATUS: the beam has NOT arrived yet — it is still far away to the north, only a white glow on the horizon; it touches nobody and nothing near the giant. The black monster is NOT visible in this frame."),
 ('n23', ['chill', 'gigato'], None, None, f"{BACK} Street level just behind the chained dog: the dog small in the bottom foreground seen from BEHIND (we see his back, the back of his head and his chained arms, NOT his face); a little ahead the two COLOSSAL boots and legs of the colossus rise out of frame — he faces north with his back to us, his legs are taller than the ruined buildings, which only reach his ankles. BEAM STATUS: the beam is still far away beyond the giant, its glow on the northern horizon is BLOCKED by his body; nothing touches the dog."),
 ('n24', ['gigato'], RAGE, 'n23', f"{BACK} SAME camera position, tilted UP along the colossus's back: his gigantic swollen shoulders and small head far above, a band of clouds crossing his back at chest height, the beam's white glow rising in the sky IN FRONT of him (north) behind his silhouette, steam from his shoulders. Back view, his proportions exactly as his model sheet. The dog is now out of frame below."),
 ('n25', ['gigato', 'friend'], DUYET, None, "Same camera as the composition reference: HIGH angle from behind the colossus's shoulder, looking north up the avenue — but the giant is THE COLOSSUS of the model sheet (grey skin, hugely swollen upper body, small head, dark jeans), NOT the red skinless body of the reference. SCALE: the camera is as HIGH as his shoulders, far above the city — the ruined buildings and the avenue are TINY far below like toys, the blocks only reach his ankles, clouds drift below his chest. He raises both open palms forward; the head of the beam rushes at him up the avenue from the far end where the black monster is tiny on the horizon."),
 ('n26', ['gigato', 'friend'], DUYET, 'n25', "SAME camera and framing as the start key: both palms thrust fully forward, the beam a split second from touching them, a thin bright line of contact, steam blasting back off his arms."),
 ('n27', ['gigato', 'friend'], DUYET, 'n26', "SAME camera and framing as the start key, and exactly the beam-splitting layout of the composition reference: the beam RIPS IN TWO at his palms into two huge columns tearing past his left and right sides, the ground boiling, rocks flying, hot steam blasting backward off his body."),
 ('n28', ['chill', 'gigato'], None, None, f"{BACK} From BEHIND the small chained dog at street level (we see the dog's BACK and the back of his head, NOT his face), looking north and UP: right ahead of him rise the two colossal legs of the colossus, who ALSO has his BACK to us (we see the back of his jeans, his heels and the back of his boots; he faces north toward the beam). Far above and far out to the left and right, the two split halves of the beam roar past the giant's sides like two rivers of light; the space between his legs around the dog is dark, calm and untouched — the beam never comes near the dog."),
 ('n29', ['chill', 'gigato'], None, 'n28', f"{BACK} SAME camera as the start key, pushed in only slightly toward the dog: the dog is STILL tiny compared with the colossus (he barely reaches the top of the giant's boot), seen from behind, chains still on his arms, looking up. Between the giant's legs it is DARK — absolutely NO beam, no light coming through between the legs toward the dog; the two beam halves stay far out to the left and right, high above, their red-white light only flickering on the edges of the frame."),
 ('n30', ['gigato', 'friend'], DUYET, 'n27', "SAME camera as the start key (high angle from behind the colossus): he now spreads both arms wide, taking the full force; the two beam halves swell enormously, light flooding the frame."),
 ('n31', ['gigato'], None, 'n30', "SAME camera as the start key, but a total WHITE-OUT: almost the whole frame blank white, only a few black ink silhouettes of flying rubble and the faint dark outline of the colossus's spread arms from behind at the bottom edge, radial speed lines. Extremely minimal."),
 ('n32', ['gigato', 'friend'], DUYET, 'n25', "Reproduce EXACTLY the camera angle, framing and layout of the composition reference (the approved frame): high camera behind the giant's right shoulder looking down the length of his back and arms; the beam comes in diagonally from the far upper right, hits BOTH open palms at the centre of the frame and RIPS IN TWO there — one half tearing off to the upper left, the other half tearing down to the lower right; the ruined city tiny far below, white steam and smoke blasting back off his body, rocks flying. The ONLY change from the composition reference: the giant is THE COLOSSUS of the model sheet with normal grey skin, swept dark hair, short beard and dark jeans — NOT the red skinless body. Same scale as the start key (the city tiny far below)."),
]
KD = {k[0]: k for k in KEYS}
NAME = {'friend': 'the black monster', 'chill': 'the chained dog', 'giga': 'the muscular man', 'gigato': 'the colossus', 'xuong': 'the giant skeleton', 'co': 'the raw-muscle giant'}

def lenh(k):
    kid, nv, comp, start, desc = k
    refs = [(COL, 'the COLOUR REFERENCE (palette and rendering of the film)')]
    if start: refs.append((f'{O}/{start}.png', 'the START KEY of this same shot (keep its camera, framing, characters and lighting; change only what is described)'))
    refs += [NV[x] for x in nv]
    if comp: refs.append((comp, 'the COMPOSITION REFERENCE (layout only)'))
    legend = 'Reference images in order: ' + '; '.join(f'image {i + 1} = {lab}' for i, (_, lab) in enumerate(refs)) + '.'
    who = ('ONLY these characters appear in this frame: ' + ', '.join(NAME[x] for x in nv) + '. Nobody else — no other creature, no other person, no dog unless listed.') if nv else 'NO character appears in this frame at all — only the environment and the beam.'
    return f"{desc}\n\n{who}\n\n{AXIS}\n\n{legend}\n\n{STYLE}", [p for p, _ in refs]

def ve(kid):
    p, refs = lenh(KD[kid]); out = f'{O}/{kid}.png'
    a = ['bash', ROOT + '/tools/x/gpt-image.sh', p, out, '--size', '1536x1024']
    for r in refs: a += ['--ref', r]
    with open(f'{O}/{kid}.log', 'w') as lg: subprocess.run(a, cwd=ROOT, stdout=lg, stderr=subprocess.STDOUT)
    print(('✅ ' if os.path.exists(out) else '❌ ') + kid, flush=True)

if __name__ == '__main__':
    want = sys.argv[1:] or [k[0] for k in KEYS if not os.path.exists(f'{O}/{k[0]}.png')]
    for w in sys.argv[1:]:
        if os.path.exists(f'{O}/{w}.png'): os.remove(f'{O}/{w}.png')
    todo = list(want); run = []; lock = threading.Lock()
    while todo or run:
        run = [t for t in run if t.is_alive()]
        while len(run) < 3:
            ok = [k for k in todo if not KD[k][3] or KD[k][3] not in want or os.path.exists(f'{O}/{KD[k][3]}.png') or (KD[k][3] not in todo and not any(t.name == KD[k][3] for t in run) and False)]
            ok = [k for k in todo if not KD[k][3] or os.path.exists(f'{O}/{KD[k][3]}.png')]
            if not ok: break
            k = ok[0]; todo.remove(k); t = threading.Thread(target=ve, args=(k,), name=k); t.start(); run.append(t)
        if not ok and not run and todo: print('❌ kẹt: thiếu key đầu cho', todo); break
        time.sleep(5)
    print('XONG_KEY2')
