import subprocess,os,sys,concurrent.futures as cf,time
R='D:/0.van-phong-ao/chaos-battle-lab'; RU='/d/0.van-phong-ao/chaos-battle-lab'; O='/d/tools/tmp/cbl-work/fin2c1/'; OW='D:/tools/tmp/cbl-work/fin2c1/'
V=RU+'/assets/avatars/'; T=RU+'/tools/anime2d/ref/'; F=T+'fin2/'; CI=RU+'/assets/img/cine/'
STY=" simple, flat, clean shapes, hand-drawn anime cel, bold black ink lineart with varied line weight, 2-tone flat cel shading with hard-edged shadows, NOT 3D, NOT a photo, NOT painterly, NOT AI art, no glow, no texture noise, no extra details, no text."
CONV="ART STYLE CONVERSION IS REQUESTED (this overrides 'keep look'): redraw this exact character from the reference as a 2D hand-drawn TV ANIME character, in the style of modern Japanese action anime (Jujutsu Kaisen / MAPPA look). KEEP the identity exactly: "
SAME="Same anime character as reference 1 (identical face, colors, outfit, same 2D anime cel style and lineart). NEW POSE + ANGLE: "
CG="Chill Guy: tan dog-like cartoon character, long flat snout with a huge black nose, half-lidded calm eyes, two long upright ears, grey knit sweater, light blue jeans rolled up at the ankle, red sneakers. "
PC="Pain Cat: tabby cat with orange and black stripes, purple ringed Rinnegan eyes, high-collared black cloak with red clouds. "
CM=O+'chill_model.png'; PM=T+'painmeow_model.webp'; DM=O+'chud_model.png'
BGS=" NO characters, NO people, NO animals, NO rain, NO lightning. Wide cinematic 16:9. simple, flat, minimal detail, clean shapes, hand-drawn anime cel background art for a TV action anime (MAPPA / Jujutsu Kaisen background style), 2-3 tones per surface, ink outlines, NOT AI art, no glow, no texture noise, no clutter, no text."
P='1024x1536'; L='1536x1024'
A={
'chill_model':(1,P,[V+'chillguy/avatarUrl.webp'],CONV+CG+"Three-quarter view facing RIGHT, full figure standing relaxed, hands in jeans pockets."+STY),
'chud_model':(1,P,[CI+'FIN_AKA_CHUD.png'],CONV+"a man with short dark hair, glasses, deadpan frowning face, high-collared black cloak with red clouds open over a black graphic t-shirt, black pants. NEW POSE: full body, three-quarter view facing LEFT, leaning back hard with one foot braced, both hands gripping and pulling a thick taut iron chain that runs out of the frame to the LEFT at chest height, gritted effort but deadpan."+STY),
'bg_plain':(0,L,[CI+'FIN_C7_PL_GROUND.webp'],"Anime background art: an endless flat wasteland battlefield of dark purple-grey cracked ground, low camera close to the ground, horizon line at 45 percent of the image height, far ruined towers small on the horizon at left and right, a huge blood red sunset sky with layered flat dark red and orange cloud bands. The middle of the ground is empty, nobody on it."+BGS),
'bg_city':(0,L,[F+'KB01.webp'],"Anime background art: view down a long straight destroyed avenue in one-point perspective, rows of ruined apartment buildings on both sides, cracked asphalt street in the middle leading from the far horizon to the viewer, blood red sunset sky with dark clouds, same red and purple palette as the reference. Street empty. Do not draw the monster or the dog from the reference."+BGS),
}
B={
'chill_dash':(1,L,[CM],SAME+CG+"sprinting at full speed toward the RIGHT, body leaning far forward almost horizontal, right fist pulled back, determined angry eyes, side view, strong anime perspective. Whole body fully inside the frame."+STY),
'chill_punch':(1,L,[CM],SAME+CG+"throwing a powerful straight punch toward the RIGHT, arm fully extended to the right edge, fist is a simple rounded cartoon mitten fist, body twisted behind it, front knee bent, gritted teeth, angry eyes, side view. Whole body fully inside the frame."+STY),
'chill_knee':(1,P,[CM],SAME+CG+"rising knee strike toward the RIGHT: body low to high, one knee driven up and forward, head ducked down, both arms pulling down, angry focused eyes, side view. Whole body fully inside the frame."+STY),
'chill_windup':(1,P,[CM],SAME+CG+"LOW ANGLE from below: leaping in the air toward the viewer's right, huge right fist raised far back over his head about to smash down, other arm forward, sweater and ears blown by wind, furious face with bared teeth. Whole body fully inside the frame."+STY),
'chill_chained':(1,P,[CM],SAME+CG+"full body front view, trapped: thick iron chains wrapped tightly around both wrists, torso, and legs, arms pulled apart to both sides by taut chains which run out of the frame to the left and right edges, straining forward, gritted teeth, shocked angry eyes looking up."+STY),
'chill_face':(0,L,[CM],SAME+CG+"CLOSE-UP cinematic shot of his head and shoulders, filling the frame, chains across the shoulders and neck, wide shocked eyes looking up to the upper right, small sweat drop, mouth slightly open, lit from the upper right by violet light with hard cel shadows, plain dark red flat background."+STY),
'chill_wrist':(0,L,[CM],SAME+"EXTREME CLOSE-UP: only his raised tan forearm with grey knit sleeve and rounded cartoon mitten fist, stopped in mid air, a thick iron chain snapped tight around the wrist, links biting, chain running taut to the lower left corner, dramatic diagonal composition, plain flat dark red background."+STY),
'pain_strike':(1,L,[PM],SAME+PC+"lunging toward the LEFT, swinging one front paw in a fast horizontal claw strike, paw extended to the left edge, cloak flying behind to the right, cold angry eyes, side view. Real cat paw, no human hand. Whole body fully inside the frame."+STY),
'pain_shard':(1,P,[PM],SAME+PC+"standing, three-quarter view facing LEFT, one paw raised high holding up a small sharp violet crystal shard above his head, cloak blown by wind, a small scratch on the cheek, cold commanding stare. Real cat paw, no human hand. Full figure inside the frame."+STY),
'shard_close':(0,L,[PM],"Same 2D anime cel style as the reference. EXTREME CLOSE-UP: a tabby cat paw with black cloak sleeve at the bottom of the frame holding up a single sharp elongated violet crystal shard in the center of the frame, facets flat shaded in light violet and deep violet, plain flat dark red background."+STY),
'friend_open':(1,L,[F+'KB01.webp',V+'friend/avatarUrl.webp'],"Same 2D anime cel style as reference 1. Draw ONLY the gigantic pitch black shadow cat creature from reference 1, front view low angle: two small cat ears, one yellow ring eye and one pink ring eye, gigantic mouth wide open with white square and fang teeth, inside of the mouth is completely EMPTY flat deep purple-black (NO energy ball, NO light), massive body spreading down into six thick finger-like tentacle legs, a few dark purple shadow shapes on the legs. No dog, no ground, no buildings, no sky. Wide, body fills the frame, whole creature inside the frame."+STY),
'friend_eyes':(0,L,[F+'KB01.webp',V+'friend/avatarUrl.webp'],"Same 2D anime cel style as reference 1. EXTREME CLOSE-UP of the upper face of the gigantic pitch black shadow cat creature: frame filled edge to edge by pitch black fur silhouette, one big yellow ring eye at left and one big pink ring eye at right, staring straight at the viewer, the top edge of a row of huge white grinning teeth at the bottom of the frame. No energy ball. No background."+STY),
'crowd':(0,L,[V+'bananacat/avatarUrl.webp',V+'popcat/avatarUrl.webp',V+'huhcat/avatarUrl.webp',V+'doge/rageAvatarUrl.webp',V+'boxingcat/avatarUrl.webp'],"ART STYLE CONVERSION IS REQUESTED (this overrides 'keep look'). One anime frame in modern Japanese action anime style: five meme characters standing close together on a ruined battlefield, waist-up, all LOOKING UP to the upper right in fear and worry, violet light falling on their faces from the upper right with hard cel shadows, red sky behind. From left to right: BANANA CAT (a cat in a banana costume, teary eyes), POP CAT (cat with small open mouth), the HUH CAT (reference 3), BUFF DOGE (very tall muscular shiba, in the back, jaw tight), BOXING CAT (orange and white cat). Each keeps the identity of its reference exactly. Animals have paws, no human hands except Buff Doge."+STY),
'giga_back':(1,L,[V+'gigachad/avatarUrl.webp',F+'KB02.webp'],"Same 2D anime cel style as reference 2. Tall extremely muscular bodybuilder man with short dark hair swept up, strictly black white and grey, seen from BEHIND, full body, legs planted wide, both arms spread out wide to both sides to shield someone, complete healthy body (nothing missing, no ash), dark pants. Symmetric heroic silhouette. Whole body inside the frame."+STY),
}
D={**A,**B}
def go(n):
    g,s,refs,p=D[n]; t=time.time()
    if os.path.exists(OW+n+'.png'): print(n,'co san',flush=True); return
    cmd=['bash','tools/x/gpt-image.sh',p,O+n+'.png']
    for r in refs: cmd+=['--ref',r]
    if g: cmd+=['--green']
    cmd+=['--size',s]
    for k in range(2):
        r=subprocess.run(cmd,cwd=R,env=dict(os.environ,TMPDIR='/d/tools/tmp'),capture_output=True,text=True,encoding='utf-8',errors='replace')
        if os.path.exists(OW+n+'.png'): print(n,'xong',round(time.time()-t),'s',flush=True); return
    print(n,'LOI',(r.stderr or r.stdout)[-300:].replace('\n',' '),flush=True)
for G in (sys.argv[1:] and [sys.argv[1:]] or [list(A),list(B)]):
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(go,G))
print('HET')
