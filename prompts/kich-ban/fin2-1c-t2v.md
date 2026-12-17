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
