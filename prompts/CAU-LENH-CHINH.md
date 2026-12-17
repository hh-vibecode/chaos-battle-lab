# CÂU LỆNH CHÍNH vẽ key anime (anh Hải chốt 17/12/2026: "ảnh titan ok đó, note lại thành prompt chính, từ giờ áp full")

**Mẫu đạt:** `tools/anime2d/ref/fin2/key1g_tach.webp` (Titan đỡ tia). Key mới phải cùng chất này, vẽ xong đặt cạnh mẫu so lại.
**Vì sao:** anh chê "thừa mứa nét, trông rất AI, dày đặc". AI thấy chỗ trống là lấp → câu lệnh phải ĐẾM nét và CHỈ RÕ chỗ để trống.

## Cách làm (4 bước)
1. **Model:** Nano Banana 3 Edit trên fal (`google/nano-banana-3/edit`, 16:9, 2K). Trang phải ghi "Free … left" mới bấm; hết lượt miễn phí → hỏi anh. GPT (gói đang có, $0) 1 lượt thì phẳng quá, nhưng SỬA LƯỢT 2 bằng câu lệnh B + tả riêng Titan / khói bên dưới là lên gần bằng Nano (thử 17/12) → key thường vẽ GPT 2 lượt, key chủ chốt mới dùng Nano. Giá Nano hết lượt miễn phí: ~$0.06 / ảnh 2K trên fal.
2. **3 ảnh đưa vào, đúng thứ tự:**
   - Ảnh 1 = BỐ CỤC: vẽ nháp bằng GPT rồi LÀM NHOÈ (GaussianBlur ~13 ở 1672px) → AI chỉ lấy góc máy, vị trí, sáng tối, không chép chi tiết thừa.
   - Ảnh 2 = MẪU NÉT: 4 khung Madhouse `D:\meme-anime-lab-videos\ref-madhouse-opm\mau-net.png` (bản quyền, KHÔNG đưa vào repo). Không có thì dùng mẫu đạt ở trên.
   - Ảnh 3 = NHÂN VẬT: mẫu chuẩn `mau_*.webp`. Nhiều nhân vật thì thêm ảnh 4, 5…
3. **Vẽ lượt 1** bằng câu lệnh A. Soi: thừa nét? đúng form? đúng màu?
4. **Sửa lượt 2** bằng câu lệnh B: chỉ sửa đúng chỗ sai trên chính hình đó, phần còn lại giữ nguyên.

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

## Riêng từng thứ (đã chạy đạt)
- **TITAN:** `the skinless giant of image 2, dark blood red raw muscle. One flat dark red shadow tone over most of the body, one brighter red tone on the side lit by the beams, thin white rim light. Only a few wide pale tendon bands: one along the spine, one across each shoulder, one on each forearm, one on the back of each thigh. No thin muscle fibers, no web of lines.` Phải ghi "not a naked man with skin", không thì ra người trần.
- **KHÓI TITAN (anh: "phải bốc khói các thứ"):** `his whole body is boiling hot. Thick white-grey steam bursts from his shoulders, spine, upper arms, hands and head, blown backward in long torn trails. Big simple rolling masses with soft edges and only two flat tones.`
- **TIA CỦA FRIEND:** `solid white with a soft pale lavender inside, soft blood red edge glow, long black streaks`. Không hồng sen, vàng, xanh.
- ⛔ Không dùng lại đuôi câu lệnh cũ "sharp thin-to-thick ink lineart, light hatching in shadows": chính nó làm hình thừa nét.
