# Thử TEXT-TO-VIDEO: Chill Guy vs Depressed (Pain) giao tranh, cảnh 1C Final Part 2 (anh 17/12 tối)

Luật: `docs/notes/lam-phim.md` mục "Text-to-video". CHỈ đưa ảnh nhân vật + nền, KHÔNG key vẽ sẵn. Tiếng: giữ tiếng gốc clip.
Bản thử: KHÔNG thay 1C đang có (1C hiện là ảnh gốc kiểu cũ), chỉ để xem model tự làm cảnh đánh tới đâu.

**Ảnh vào (3):** `tools/anime2d/ref/fin2/chill_model.webp` · `tools/anime2d/ref/painmeow_model.webp` · `tools/anime2d/ref/fin2/bg_city.webp`
**Model đề xuất:** HappyWan 720p 10s (vidIQ 140 credit; nhận tối đa 9 ảnh mẫu, ra kèm tiếng). Chờ anh gật.

## Bản 3 = ĐÃ CHẠY 17/12 tối (Seedance 2.5 · 10s · 720p · vidIQ 380 credit · job_818a44fc-7bf9-4936-b90c-39c7bf6ce36d)
Anh đổi (17/12): BỎ văng qua nhà; giao tranh 1vs1 căng, kết = 1 pha 2 con cùng ra đòn, ĐẨY LÙI ra 2 bên, ngang tài ngang sức.
Mẫu hiệu ứng anh gửi (manga, bản quyền → để `out/t2v-1c/`, KHÔNG vào repo): (1) cú đấm xa nhả CHUỖI VÒNG XUNG KÍCH trắng to dần, mép mực gai, đá văng, vạch tốc độ ngang;
(2) 2 người va nhau ở giữa, LƯỠI SÓNG DỌC trắng bùng lên, đất đá xẻ thành 2 BỨC TƯỜNG toé sang 2 bên.
Cách viết (anh: "prompt cho nó hiểu về keyframe + cách triển khai keyframe + mấy cái học từ cảnh anime"): GPT (Codex, `-i` 5 ảnh) nhìn ảnh mẫu rồi viết; yêu cầu gửi GPT có đủ
6 KEY / đòn, nhịp vẽ trộn 1/1 · 1/2 · 1/3, tương phản nhịp, nén → xả, impact frame, slow-mo chi tiết, tiếng (trầm nén → lặng 0,5s → nổ), cảm xúc nhân vật. Yêu cầu: `out/t2v-1c/yeu-cau.txt` (nháp).
Ảnh vào Seedance: CHỈ Chill · Depressed · nền (luật "ảnh mẫu chỉ cho thứ cần đúng nguyên bản"). Bản GPT 5724 ký tự → rút còn 3482 (vidIQ tối đa 4000).
```
STYLE: 2D hand-drawn Japanese TV action anime, sakuga timing, thin clean ink lines, flat two-tone cel shading, readable silhouettes, strong curved poses, graphic black-and-white impact frames. Palette of Image 3: blood-red sky, low yellow sun, purple-gray concrete. Simple background, fighters clear. Effects are hand-inked flat shapes, never soft CGI.

CHARACTERS
Image 1, Chill Guy: tan cartoon dog, long muzzle, solid black nose, upright ears, half-lidded eyes, tiny calm smirk. Gray ribbed sweater, pale blue cuffed jeans, red sneakers. Fights bare-handed, relaxed but focused.
Image 2, Depressed Cat: fluffy brown-black-orange tabby head, sad but determined purple ringed eyes, tall black cloak with red clouds outlined in white. Fights with paws and small round purple energy shields.
Image 3: the ruined street, low sun at the vanishing point.

ANIMATION RULES: every full strike has six keys: K1 guard; K2 anticipation, body winds away from the strike, knees loaded (big blow: wind back twice); K3 1-2 frame ink smear with speed lines; K4 impact, both bodies freeze 0.1-0.15s while effects and camera keep moving, 1-2 inverted black-and-white frames, then flash, white core, shock ring, debris past camera, ground damage; K5 overshoot and recoil, feet gouging ground; K6 recover or reaction. Combo hits use K2 to K4 only. Exchanges and the final collision on ones (24 drawings/s), normal motion on twos, standoff and holds on threes; contrast held poses with explosive bursts. Each shot is a complete exchange. Chill Guy always screen-left facing right, Depressed Cat always screen-right facing left.

TIMELINE
0-1s: wide view down the street, both settle into opposing stances. Low bass rumble, wind.
1-3.2s: fast evenly matched exchange, one side-on shot. Chill punches, Cat parries with a purple paw shield (flash, small ring). Cat kicks, Chill blocks and pivots. Chill sweeps low, Cat hops and swipes, Chill ducks. Each contact: sharp crack, flash, small ring, dust; cloth snaps on every whoosh.
3.2-4s: Chill winds his fist far back (K2), smear (K3), K4: a chain of white oval shock rings with black ink edges grows bigger and bigger along the punch line toward Cat, speed lines, stones blasted away. Cat braces behind a round purple shield, the rings ripple it, he slides back a step.
4-6s: slow-motion standoff on threes, close-ups and two-shot. Chill calm, Cat's eyes narrow with resolve. Both wind back twice, energy gathers, sweater, whiskers and cloak lift, single dust grains, a sweat drop, floating pebbles, air bending between them. Camera pushes in. Bass tightens, then total silence for the last half second.
6-7.2s: final simultaneous collision on ones, wide side view. Both launch as opposing ink smears, fist and paw meet exactly center frame, freeze 0.1-0.15s, 1-2 inverted frames, then a tall vertical white shock blade erupts between them and the debris tears into two enormous walls of rock and dust blasting outward left and right. Deafening crack and boom.
7.2-8.8s: both forced backward equally, Chill sliding left, Cat sliding right, feet carving long grooves, dust walls roll behind them. Camera pulls wide. Scraping stone, debris raining.
8.8-10s: wide symmetrical hold, Chill at the left edge, Cat at the right, still facing each other across the torn road, both standing, neither wins. Dust settles, sun glows between them, sound fades to wind.

AVOID: side swapping, extra characters, text, logo, speech, 3D, photorealism, glowing particles.
```

## Bản Kling 4.5 (anh 17/12 tối: "mô tả cho chuẩn, mèo màu lông + áo Akatsuki, Chill Guy ghi rõ là nhân vật Chill Guy + mô tả")
Khung đầu @image_1 = `tools/anime2d/ref/fin2/bg_city.webp` (phố trống), nhân vật CHỈ tả bằng chữ (Kling 4.5 không nhận ảnh mẫu). Nháp 480p 10s = $0.49.
Lệnh: `node tools/x/kling.js --start out/t2v-1c/nen-kling.png --prompt-file <câu dưới> --dur 10 --out out/kling/1c.mp4 --go`
```
Story: On the empty ruined street of @image_1 under a blood red sky, Chill Guy and Depressed Cat fight an evenly matched hand-to-hand duel that ends in one head-on collision pushing both apart.

0-1s: Continues from @image_1, wide shot down the street, camera low. Chill Guy lands on the left, Depressed Cat floats down on the right, both take fighting stances. Dust drifts.
1s hard cut. 1-3s: Side medium shot, camera tracks with them. Fast exchange: Chill throws a jab and a cross, the Cat parries both with the backs of his paws (white sparks, dust puffs); Chill spins a high roundhouse kick, the Cat leans back under it; the Cat counters with a palm strike, Chill blocks with crossed forearms and skids back, sneakers leaving two dark tracks.
3s hard cut. 3-4.5s: Chill pulls his right fist far back, body coiled like a spring, then punches from a distance: a chain of white shock rings with spiky black ink edges grows bigger and bigger along the punch line, rocks blasted away, horizontal speed lines. The Cat snaps open a round purple energy shield, the rings ripple it, he slides back.
4.5s hard cut. 4.5-6.5s: Sudden extreme slow motion. Alternating close-ups: Chill's calm half-lidded eyes and tiny smirk, a drop of sweat; the Cat's sad purple ringed eyes narrowing. Both wind back for their strongest blow, sweater and cloak lifting, pebbles floating, the air bending between them. Total silence.
6.5s hard cut. 6.5-8s: Snaps to full speed, wide side view. Both launch as ink smears, fist and paw meet exactly in the centre: one inverted black and white impact frame, a tall vertical white shock blade erupts between them, the ground debris splits into two huge walls of rock and dust tearing outward left and right.
8s hard cut. 8-10s: Both are pushed back to the left and right edges, sliding on their feet, carving long grooves, then stop and face each other across the torn road, equal strength, dust settling.

Look: 2D hand-drawn Japanese TV action anime in the Madhouse style of One Punch Man season 1: thin confident ink outlines, big flat simple shapes, few lines on bodies, flat cel shading with hard two-tone shadows, high contrast blood red sky, black and purple, effects drawn as flat graphic shapes with ink edges, smear frames, speed lines and impact frames on every hit, sakuga key animation, normal real-time speed except the one slow-motion beat.
Rules: CHILL GUY is the famous "Chill Guy" meme character: a small anthropomorphic cartoon dog with a light tan head, a long blunt snout ending in a big solid black nose, two tall upright ears, small half-lidded relaxed eyes, a tiny confident smirk, a loose light grey knit sweater, pale blue rolled-up jeans, red and white sneakers. He always looks calm and unbothered and fights bare-handed. DEPRESSED CAT is a fluffy calico tabby cat with patchy orange, brown and black fur, a cream muzzle, pink nose, long white whiskers and sad half-closed lavender purple eyes with concentric ripple rings; he wears the Akatsuki cloak from Naruto: a long black cloak with a high stiff collar up to his chin, red lining and red clouds outlined in white; only his small paws come out of the sleeves. Chill Guy always stays on the left facing right, the Cat on the right facing left. Only these two characters. Keep the purple shield color identical in every shot.
Avoid: text, logo, speech, extra characters, swapping sides, 3D render, photoreal textures, pink haze, sparkles, glowing particles.
```
