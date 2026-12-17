# CÂU LỆNH CHÍNH vẽ key anime (anh Hải chốt 17/12/2026: "ảnh titan ok đó, note lại thành prompt chính, từ giờ áp full")

> ⚠️ (anh 17/12 tối) DẠNG CUỐI = GIGACHAD KHỔNG LỒ CÓ DA, y mẫu Gigachad gốc (xám trắng đen, tóc vuốt, râu ngắn), cao hơn mây — KHÔNG phải người khổng lồ lột da đỏ. CHỈ QUÁ TRÌNH BIẾN giống titan: mọc từ XƯƠNG → CƠ → GÂN → phủ DA. Mẫu `mau_titan.webp` (đỏ lột da) + key `key1g_tach_gpt.webp` = SAI dạng cuối, chỉ dùng tham khảo giai đoạn đang mọc / bố cục xẻ tia. MẪU ĐÚNG (y game): dạng thường `assets/avatars/gigachad/avatarUrl.webp` → biến: `assets/img/gigachad/GT_SKEL.webp` (khung xương) → `GT_MUSCLE.webp` (cơ đỏ + gân) → dạng cuối = DẠNG TO `assets/avatars/gigachad/rageAvatarUrl.webp` (Gigachad xám có da, thân trên phình cực to, đầu nhỏ, quần jean) phóng lên khổng lồ cao hơn mây.

> ⚠️ (17/12 tối) Cách làm CHÍNH giờ là 1 clip AI trọn cảnh, KHÔNG vẽ key (checklist 🎬 đầu CLAUDE.md). File này CHỈ dùng khi anh bảo vẽ key. Bộ key GPT cảnh 1G bị anh chê "xấu, không ra chất" (nhạt, bệt) — vẽ key lại thì phải đậm như bộ triệu hồi `key1ef_*`.

**Mẫu đạt:** `tools/anime2d/ref/fin2/key1g_tach_gpt.webp` (GPT 2 lượt, anh chốt 17/12: "áp prompt cho GPT, như ảnh 2 là ok") và `key1g_tach.webp` (Nano). Key mới phải cùng chất này, vẽ xong đặt cạnh mẫu so lại.
**Vì sao:** anh chê "thừa mứa nét, trông rất AI, dày đặc". AI thấy chỗ trống là lấp → câu lệnh phải ĐẾM nét và CHỈ RÕ chỗ để trống.

## ⚠️ ĐỌC TRƯỚC: "ít nét" CHỈ áp cho THÂN nhân vật (anh chê 17/12: "sao đơn giản thế", "quá lười")
- Em từng áp "nền trống ≥ nửa khung" cho mọi key → 6 khung phẳng, nền đen trơn, thua hẳn bộ triệu hồi. SAI.
- **Thân:** gọn, mảng lớn, ít nét. **Bối cảnh:** phải GIÀU như bộ triệu hồi (`key1ef_01…11.webp`): trời đỏ cuộn, phố đổ nát 2 bên, đá / xe / cột đèn tiền cảnh, khói, 3 lớp sâu, ánh sáng hắt thật. Đưa `key1ef_06` + `key1ef_07` làm ảnh mẫu thế giới.
- Nền tối trống chỉ dùng cho khung LẶNG hoặc nhìn từ trên cao (như cú tia rách).
- **Số khung:** cảnh lớn ~10s phải có 12–18 key, RỘNG và ZOOM xen kẽ (mắt, tay, chân, miệng, vật vỡ). Không được toàn khung rộng.
- Mỗi key có chỉ đạo riêng: góc cực đoan (kiến nhìn lên, ống kính cong, phối cảnh lao vào máy), tiền cảnh, hướng sáng.

## Cách làm (4 bước)
1. **Model: GPT, LUÔN 2 LƯỢT** (`tools/x/gpt-image.sh`, gói đang có, $0, ~1–2 phút / lượt). ⛔ Không đưa anh xem bản lượt 1: nó phẳng, nhà thành khối hộp. (17/12 tối so GPT với Nano CÙNG câu lệnh 3 key cảnh 1G: GPT bám kịch bản, ít nét hơn → anh chốt "xài gpt".) Nano Banana 3 chỉ là dự phòng khi GPT 2 lượt vẫn hỏng (fal, còn 12 lượt miễn phí tính tới 17/12, sau đó ~$0.06 / ảnh 2K → hỏi anh).
2. **3 ảnh đưa vào, đúng thứ tự:**
   - Ảnh 1 = BỐ CỤC: vẽ nháp bằng GPT rồi LÀM NHOÈ (GaussianBlur ~13 ở 1672px) → AI chỉ lấy góc máy, vị trí, sáng tối, không chép chi tiết thừa.
   - Ảnh 2 = MẪU NÉT: 4 khung Madhouse `D:\meme-anime-lab-videos\ref-madhouse-opm\mau-net.png` (bản quyền, KHÔNG đưa vào repo). Không có thì dùng mẫu đạt ở trên.
   - Ảnh 3 = NHÂN VẬT: mẫu chuẩn `mau_*.webp`. Nhiều nhân vật thì thêm ảnh 4, 5…
3. **Lượt 1 (vẽ)** bằng câu lệnh A, `--ref` 3 ảnh trên, `--size 1536x864`. Soi: thừa nét? đúng form? đúng màu?
4. **Lượt 2 (sửa, bắt buộc)** bằng câu lệnh B + C, `--ref` ảnh lượt 1 rồi ảnh mẫu nhân vật. Soi lại bằng mắt, còn sai thì lượt 3 chỉ sửa đúng chỗ đó.

## A. Câu lệnh vẽ (thay phần trong <…>)
```
Draw one finished frame of a 2015 Madhouse TV anime episode. Image 1 is a blurred LAYOUT sketch: follow only its camera angle, positions and light. Image 2 is four real frames that show the DRAWING STYLE: copy only how simple the shapes are, how bodies are big dark flat areas with a thin bright rim, how empty the backgrounds are. Never copy its characters, capes or text. Image 3 is <NHÂN VẬT: tả ngắn hình dáng, màu, số tay chân>.

SCENE: <góc máy, ai đứng đâu, đang làm gì, ánh sáng từ đâu>.

DRAW VERY LITTLE. This is the most important rule.
- <NHÂN VẬT>: almost a silhouette. One flat dark tone for the whole body, one brighter tone only where the light hits, one thin white rim light. At most ten short interior lines on the entire body. No hatching, no texture lines.
- <HIỆU ỨNG>: clean, flat, solid shapes with one soft edge glow. No black outline. Only four or five long streaks inside.
- <KHÓI / BỤI>: three or four big soft simple masses with two flat tones.
- <NỀN>: one flat near-black plane. Only about <15> simple dark blocks near the action, everything else is plain empty darkness.
- DEBRIS: at most twelve plain chunks. No cracks network, no lightning, no sparks, no small particles.
At least half of the picture must stay empty and calm.

Thin even line, flat cel paint, soft painted background, slight broadcast softness. Colors only <3-4 MÀU>. Forbidden: extra detail, busy texture, comic book inking, heavy outlines, hatching, sharpened digital look, 3D, glow particles, text, border, other characters. Wide 16:9.
```

## B. Câu lệnh sửa
```
Edit image 1, a finished frame of a 2015 Madhouse TV anime episode. Keep the camera, composition, <những thứ giữ>, line style and flat cel paint exactly as they are. Change only <chỗ sai>.
1. <sửa gì, đếm rõ số nét / số mảng>.
Do not add anything else. No extra lines, no extra buildings, no extra rocks, no text.
```

## C. Câu lệnh lượt 2 đã ra mẫu đạt (Titan đỡ tia, chép rồi đổi phần nhân vật / cảnh)
```
EDIT of image 1, a finished frame of a 2015 Madhouse TV anime episode. Keep the camera, composition, the pose, the three beams, the empty dark areas and the flat cel paint exactly as they are. Change only these things.
1. THE GIANT: he must be the skinless giant of image 2, dark blood red raw muscle, not a naked man with skin. One flat dark red shadow tone over most of the body, one brighter red tone on the side lit by the beams, thin white rim light. Only a few wide pale tendon bands: one along the spine, one across each shoulder, one on each forearm, one on the back of each thigh. No thin muscle fibers, no web of lines.
2. STEAM: his whole body is boiling hot. Thick white-grey steam bursts from his shoulders, spine, upper arms, hands and head, blown backward in long torn trails, big simple rolling masses with soft edges and only two flat tones.
3. CITY: the plain boxes next to the beams become about fifteen small dark anime buildings with simple windows, some broken and leaning, red light on the edge near the beam, plus twelve plain dark flying chunks.
4. BEAMS: whiter core, sharper torn black ink streaks, deeper near-black background.
Do not add anything else. No extra lines, no text. Wide 16:9.
```

## Riêng từng thứ (đã chạy đạt)
- **TITAN:** `the skinless giant of image 2, dark blood red raw muscle. One flat dark red shadow tone over most of the body, one brighter red tone on the side lit by the beams, thin white rim light. Only a few wide pale tendon bands: one along the spine, one across each shoulder, one on each forearm, one on the back of each thigh. No thin muscle fibers, no web of lines.` Phải ghi "not a naked man with skin", không thì ra người trần.
- **KHÓI TITAN (anh: "phải bốc khói các thứ"):** `his whole body is boiling hot. Thick white-grey steam bursts from his shoulders, spine, upper arms, hands and head, blown backward in long torn trails. Big simple rolling masses with soft edges and only two flat tones.`
- **TIA CỦA FRIEND:** `solid white with a soft pale lavender inside, soft blood red edge glow, long black streaks`. Không hồng sen, vàng, xanh.
- ⛔ Không dùng lại đuôi câu lệnh cũ "sharp thin-to-thick ink lineart, light hatching in shadows": chính nó làm hình thừa nét.
