# Việc dở 17/12 — Kling 4.5 qua API (fal.ai) để Claude tự gọi

Anh 17/12: tìm bên có Kling 4.5 + API cho Claude điều khiển thay anh; giá ngang Kling gốc (rẻ hơn càng tốt), phải uy tín.
→ Anh duyệt hướng **fal.ai**, chiều 17/12 cho phiên **WINDOWS** làm tiếp.

## Vì sao fal.ai (tra 17/12/2026)

| Bên | 1080p / giây | Clip 5s | API cho Claude | Uy tín |
|---|---|---|---|---|
| kling.ai web gói Standard ($8.80 = 660 credit) | ~$0.20 (nếu 15 credit/s — số 1 người thử 11/12, Kling chưa công bố) | ~$1.00 | ❌ anh tự bấm | gốc |
| kling.ai web gói Pro ($32.56 = 3000 credit) | ~$0.16 | ~$0.82 | ❌ | gốc |
| API chính hãng Kling | chưa công bố | — | ❌ 4.5 mới mở cho doanh nghiệp được chọn | gốc |
| **fal.ai** | **$0.197** | **$0.985** | ✅ | cao (đối tác lớn của Kling) |
| kie.ai | $0.177 | $0.885 | ✅ | thấp hơn (bán lại nhỏ, nạp trước) |

Giá nháp 480p trên fal: **$0.049/s** (5s ≈ $0.25). Nháp ưng → nâng lên 1080p qua `draft-to-video` ($0.197/s), trong 14 ngày.
So sánh: hôm 16/12 dùng Kling 4.5 qua vidIQ = 200 credit vidIQ / clip 5s 1080p (`docs/notes/lam-phim.md`).

## API fal.ai (Kling 4.5 Preview)

- Ảnh → video: `https://fal.run/kling/v4.5-preview/image-to-video` (model id `kling/v4.5-preview/image-to-video`)
  - `prompt` (gọi khung đầu `@image_1`, khung cuối `@image_2`) · `start_image_url` · `end_image_url` (mỗi ảnh ≥300px mỗi cạnh, ≤30 MB, tỉ lệ 2:5–5:2)
  - `duration` 3–45 (mặc định 10 — LUÔN đặt rõ, vd 5) · `resolution` `"480p"` (nháp) | `"1080p"` (mặc định)
  - Trả về `video` (+ `draft_id`, `draft_expires_at` nếu 480p).
- Nâng nháp: `kling/v4.5-preview/draft-to-video` (đưa `draft_id`).
- Chữ → video: `kling/v4.5-preview/text-to-video`.
- Không có tham số tiếng / tỉ lệ khung riêng → tỉ lệ theo ảnh khung đầu.
- Tài liệu: https://fal.ai/models/kling/v4.5-preview/image-to-video/llms.txt (đọc lại trước khi code, có thể đã đổi). Việc lâu → dùng hàng chờ `https://queue.fal.run/<model id>` (gửi → hỏi trạng thái → lấy kết quả), header `Authorization: Key <key>`.
- Ảnh khung: thử gửi data URI base64; không nhận thì đẩy lên kho tạm của fal (hoặc R2 `tools/x/r2.js url`).

## Việc phiên Windows làm

1. Anh: đăng ký fal.ai → nạp ít ($10–20) → tạo API key → lưu `D:\tools\fal-key.txt` (Mac: `~/.config/chaos-battle-lab/fal-key.txt`). KHÔNG dán chat, KHÔNG in, KHÔNG commit.
2. Claude viết `tools/x/kling.js`: `--start a.png --end b.png --prompt "…" --dur 5 [--draft] [--from-draft <id>] --out x.mp4`
   - In GIÁ ƯỚC TÍNH trước khi gửi; mặc định CHỈ in giá, phải có `--go` mới tạo (luật: hỏi anh + báo tiền trước mỗi lần tạo).
   - Ghi sổ mỗi lần tạo (ngày, model, giây, độ phân giải, tiền, draft_id, đường dẫn) vào `out/kling-log.json` (gitignore) để nâng nháp sau.
   - Video tải về để ổ D / `out/`, không commit.
3. Thử 1 clip nháp 480p 5s (~$0.25) bằng cặp khung có sẵn của Final Part 2 → so với clip Kling qua vidIQ hôm 16/12.
4. Ghi cách dùng vào `docs/notes/lam-phim.md` (mục AI video) + skill `anime-2d` / `dung-phim`, rồi xoá dòng việc dở trong CLAUDE.md.

Nguồn: fal.ai llms.txt ở trên · https://kie.ai/pricing · https://www.inreels.ai/blog/kling-4-5-preview · https://note.com/akiyoshisanbass/n/nc1e3b8ca2f47 · https://www.eesel.ai/blog/kling-ai-pricing

## Bổ sung 17/12 (Mac)
- Đã có skill `kling-prompt` (câu lệnh + quy trình + mẫu Chaos vs Pain Cat) — phiên Windows đọc skill đó trước khi viết câu lệnh.
- Còn chờ anh chốt: đoạn đánh dùng nét hắc ám nền lược giản (Madhouse) hay nét chiếu rạp nền đẹp như video mẫu Pokémon → HỎI anh trước khi vẽ khung.

## Windows 17/12: đã xong bước 1 + 2
- Key đã lưu ở `D:\tools\fal-key.txt`, `--check` chạy được. Công cụ: `tools/x/kling.js` (cách dùng ở đầu file; mặc định chỉ in giá, `--go` mới tạo, mặc định nháp 480p, chặn $3 / lần).
- Mới chạy phần không tốn tiền (`--check`, in giá). CHƯA tạo clip thật nào → phần gửi / chờ / tải video chưa được thử.

## Giá Seedance và Kling (tra 17/12/2026, ảnh → video, $/giây trên fal.ai)
| Model | 480p | 720p | 1080p | 4K | 12s bản 1080p |
|---|---|---|---|---|---|
| **Kling 4.5 Preview** | 0.049 (nháp) | — | **0.197** | — | $2.36 (+ nháp $0.59) |
| **Kling 4** | — | 0.157 | 0.235 | 0.549 | $2.82 |
| Kling 4 Flash | — | 0.094 | — | — | — |
| **Seedance 2.5** | 0.2205 (có nháp) | 0.473 | 1.164 | 1.84 | $13.97 (+ nháp $2.65) |
| Seedance 2.5 Flash | 0.1345 | 0.3024 | — | — | — |
| Seedance 2.0 | 0.1406 | 0.3024 | 0.7484 | 1.5552 | $8.98 |
| Seedance 2.0 Fast | — | 0.2419 | — | — | — |

vidIQ, clip 5s: Kling 4.5 1080p = 200 credit · Seedance 2.5 720p = 190 · Seedance 2 720p = 150 · Seedance 2 Fast 720p = 125.

**Kling 4 đáng thử cho cảnh đánh theo keyframe** (4.5 Preview chỉ nhận khung đầu + cuối):
- `kling/v4/image-to-video`: `middle_image_urls` (tối đa 8 key giữa) · `multi_prompt` (câu lệnh + số giây riêng từng cảnh) · 3–30s · tới 4K. Không có nháp 480p.
- `kling/v4/reference-to-video`: thêm tối đa 10 ảnh mẫu + 7 nhân vật (`elements`) → có thể giữ mặt meme qua các cú cắt. Cùng giá.
- Chưa thử trên meme của mình, `kling.js` chưa hỗ trợ Kling 4.

## Test 1: Giant Friend bắn laze (17/12 chiều, Kling 4.5 nháp 480p 6s, 1 lần, $0.29)
- Anh muốn AI nâng cấp 2 cảnh: Giant Friend bắn laze + Gigachad chạy ra hoá Titan kiểu AoT chắn tia. Anh dặn TIẾT KIỆM: mỗi lần chỉ 1 clip, 1 bên; có lượt free thì dùng free trước; vừa làm vừa giám sát chi phí.
- Kết quả: 1 khung đầu GPT + câu lệnh 4 nhịp ra ĐÚNG 3 shot, cắt đúng giây 3.0 và 4.5. Friend (không mắt, 2 cái cười, viền đỏ), Chill bị xích, màu tia giữ nguyên qua các cú cắt. Tạo ~1 phút.
- Chưa ổn: 0.75–1.9s Friend gần như đứng im (cắt được) · lúc bắn ra QUẢ CẦU sáng phình to chứ chưa ra hình TIA · nửa trên toà tháp chưa đổ rõ.
- Nháp ở `out/review/kling-laze/` trên PC (+ Desktop). Khung đầu / cuối cảnh Gigachad + câu lệnh đã sẵn (`B_start.png`, `B_end.png`, `D:\tools\tmp\cbl-work\kling\B.txt`), CHƯA tạo clip.
- Anh đã mua gói fal Starter $20 / tháng. 5 lượt free HappyWan / Nano Banana 3 (dùng trước 31/01/2027) CHỈ chạy trên web Playground / Sandbox, không qua API.
- HappyWan qua API đang giảm 50% tới 14/01/2027: ~$0.05/s 720p, ~$0.10/s 1080p.

## Cách mới: cho AI TỰ DO (anh 17/12 chiều: "mình mới là giới hạn của AI, cái mình vẽ ra làm nó bị bó buộc")
- Anh chê clip laze Test 1: Friend bất động, không giống Friend, chưa đủ to.
- Hướng mới: KHÔNG đưa khung đầu. Đưa **ảnh mẫu nhân vật + ảnh bối cảnh**, câu lệnh chỉ kể CHUYỆN GÌ XẢY RA, góc máy / cắt cảnh / chuyển động / hiệu ứng để AI tự quyết (chế độ reference-to-video).
- Ảnh mẫu phải CHUẨN FORM NGUYÊN BẢN (đồ lại đúng dáng, chỉ đổi nét): `tools/anime2d/ref/fin2/mau_friend|mau_chill|mau_giga|mau_titan.webp` + nền `bg_city.webp`. Friend trùng 96% bóng ảnh gốc. Răng Friend = vài mảng RỜI, không phải hàm răng cưa.
- Câu lệnh 1E (triệu hồi) + ý 1F (bắn): `prompts/kich-ban/fin2-1e-1f-ai-tu-do.txt`. CHƯA tạo clip, chờ anh gật.
- Anh chê key đầu "nghĩ đơn giản quá" → vẽ lại 11 key góc táo bạo `tools/anime2d/ref/fin2/key1ef_01…11.webp` (1–7 = 1E, 8–11 = 1F), đã lên Studio. Ảnh mẫu thêm: `mau_dep`, `mau_manh`, `mau_tia`. Key chỉ để dẫn không khí + cỡ, KHÔNG khoá khung đầu.
- ⚠️ Rủi ro của cách thả tự do (gặp 16/12): AI tự đổi bên trái / phải, bỏ impact frame.
- Model nhận ảnh mẫu (giá 17/12): Seedance 2 qua vidIQ (`ingredients`, tối đa 9 ảnh) 8s 720p = 240 credit · trên fal: HappyWan ~$0.10/s 720p, Kling 4 $0.157/s 720p, Seedance 2 Fast $0.2419/s 720p, Seedance 2 ~$0.30/s 720p. Kling 4.5 KHÔNG nhận ảnh mẫu.

## 17/12 chiều muộn: đưa MẪU + NỀN TRỐNG, còn lại AI tự làm (anh chốt cách thử)
- ⛔ Đừng đưa key có nhân vật vẽ lại làm ảnh tham khảo: AI chép theo nhân vật sai trong key (key 7 vẽ Friend 4 chân, bản gốc 5 chân). Ảnh đưa vào = mẫu nguyên tác + nền KHÔNG người (`bg_1e.webp`). Cần chỉ bố cục thì ghép mẫu nguyên tác lên nền bằng code (`bo_cuc_1e.webp`).
- Kling 4.5 chỉ nhận khung đầu / cuối. Kling 4 nhận ảnh mẫu: `kling.js --refs a.png,b.png … ` (Flash 720p $0.094/s mặc định, `--v4` $0.157/s). fal không có lượt free cho Kling.
- HappyWan reference: lượt free CHỈ tới 480p + 10s, bấm trên web Playground (trả tiền: 480p $0.05/s · 720p $0.10/s · 1080p $0.20/s). Tạo lâu: 10s 480p đã quá 10 phút.
- Titan (anh): SIÊU khổng lồ · đỡ = HAI TAY ĐƯA LÊN TRƯỚC MẶT chắn · tia tách đôi sang 2 bên · khói tan còn nửa người, nửa mặt, vẫn mỉm cười rồi tan thành tro.
- Test Kling 4 Flash cảnh 1G (12s, $1.13, Claude tự đổi model chưa hỏi, anh nhắc: "Kling" = 4.5, đổi gì cũng phải xác nhận). Được: Gigachad, Titan, Chill đúng mẫu; đoạn sét → xương → cơ mọc đẹp. Hỏng: tia thành 2 luồng đâm vào từ hai bên (không phải 1 tia bị xẻ đôi), tay không chắn trước mặt, Chill đứng bỏ tay ra sau, Gigachad nhỏ vẫn còn khi đã có Titan, cuối phim không mất nửa người mà bị vạch sáng hình chữ V, nền + tia bị dán y nguyên ảnh mẫu.
- Phương án cho Kling 4.5 nhận mẫu (CHƯA thử): gom mẫu + nền vào 1 tấm làm khung đầu, câu lệnh "reference sheet, 0.3s hard cut", nháp 480p 12s $0.59.
- HappyWan 1E (lượt free, 480p, 10s, $0): Được: Depressed đúng mẫu, mảnh vỡ mở mắt + sóng tím, bóng hai tai phủ thành phố, nụ cười mở sau lưng mèo, tụ sáng giữa hai hàm. Hỏng: 5.2–6.4s Friend sai form (lông, thân u, có tay như gấu), toàn thân có hai tay buông chứ không phải 5 chân thẳng, đoạn cuối chính diện + gần như đứng yên, mảnh vỡ dính trước mặt mèo chứ không bay tới máy.
- (anh 17/12 tối) CÁCH LÀM (sửa lại, dòng cũ hiểu lệch ý anh): trọn cảnh trong 1 clip 10s như 1E; cảnh khó thì đưa thêm key chủ chốt làm ảnh mẫu, không chẻ thành clip ngắn khung đầu + cuối.
- fal: lượt miễn phí xem ở trang Generate (`/dashboard/create/video?model=happy-wan`, nút Generate ghi "Free · N left"), trang Playground chỉ hiện 1 trong 2 nhóm lượt. HappyWan dài 2-45s; miễn phí tới 10s 480p (con số của trang Playground, trang Generate chưa thử); 480p $0.05/s, 720p $0.10/s, 1080p $0.20/s.
- KEY CHỦ CHỐT cảnh đỡ tia = tia rách làm hai nhìn từ trên cao (thẻ `do-3`, mẫu Boros giây 6.40-11.1 anh gửi). Màu tia theo Friend: lõi trắng ngả tím nhạt, vệt mực đen, viền đỏ máu, KHÔNG hồng sen.

## Câu lệnh 1F + 1G, 1 clip HappyWan 10s (17/12)
> 17/12 tối: TRƯỚC clip phải vẽ xong 18 key mới → `docs/notes/viec-do-17-12-key-1g.md` (việc giao Mac). Ảnh 1 (khung cuối 1E) = `tools/anime2d/ref/fin2/khung_cuoi_1e.webp`, Chill bị xích = `chill_xich_1g.webp`.
5 ảnh mẫu: khung cuối 1E · Gigachad · Titan · Chill bị xích · key tia rách (`tools/anime2d/ref/fin2/key1g_tach.webp`).
```
2D hand-drawn TV anime, Madhouse style: very few lines, flat cel shading, big dark silhouettes with a thin bright rim, calm empty backgrounds. Colors only black, dark purple, blood red and white. One continuous flowing sequence, the camera never stops moving and every beat melts into the next. Epic, brutal, heroic, gigantic scale.

This is the direct continuation of the previous shot. Image 1 is the LAST FRAME of that shot: start from this place, this sky and this moment.

CHARACTERS. Copy them EXACTLY from their images in every frame. Never redesign them.
- The monster FRIEND in Image 1: one flat pitch black silhouette, two pointed ears, no eyes, two white grins, five thick straight legs, no arms, no fur.
- Image 2 is GIGACHAD: muscular bearded man, bare chest, dark trousers, strictly black, white and grey even in red light.
- Image 3 is his TITAN form: the same man as a skinless giant, dark red raw muscle, a few pale tendon bands, short hair and beard, two arms, two legs. White steam always pours off his body.
- Image 4 is CHILL GUY: small calm dog, grey sweater, blue jeans, red sneakers, both arms held by iron chains.

THE BEAM: solid white with a soft pale lavender inside, long black ink streaks, blood red edge glow. As thick as a city block. Never pink, never yellow, never blue.

Image 5 is the KEY PICTURE of the climax: reach exactly this camera, this pose and these two beams at the end.

What happens, in order:
1. The white ball in Friend's grin shrinks to a point, one instant of silence, then ONE gigantic beam blasts out, the city is torn loose on both sides of it.
2. At the other end of the street tiny Chill Guy stands chained, his face lit white. A huge black boot slams down right in front of the camera: Gigachad slides in between him and the beam.
3. Close on Gigachad's face, completely calm, he bites his own hand.
4. One colossal lightning bolt swallows him. Inside a tower of boiling steam a giant rib cage and spine shoot up past the rooftops, red muscle races over the bones, he keeps growing past the clouds. Buildings only reach his ankles.
5. The Titan thrusts BOTH HANDS STRAIGHT OUT in front of him, palms open, and the beam slams into them. One frozen black and white instant: only one small point of light burns at his palms.
6. The camera sweeps up high behind him into Image 5: from that point two thin white threads rip across the city, then swell into TWO colossal beams, one to the left, one to the lower right. He does not let go, his arms shake, his feet are pushed back, steam tears off his back. Hold this picture to the end.

Only one monster, only one beam coming in, only one Titan. After the transformation there is no small Gigachad anymore. No text, no other characters, no 3D look.
```

## Claude tự bấm HappyWan free trên web fal (Mac, 18/12)
- Phiên VSCode không thấy công cụ Chrome → chạy phiên phụ: `claude -p --chrome --model opus --allowedTools "ToolSearch,mcp__claude-in-chrome__…" < lenh.txt` (câu lệnh đưa qua stdin). Lần đầu chạy `--chrome` tự tạo cầu nối (NativeMessagingHosts).
- Trang `https://fal.ai/dashboard/create/video?model=happy-wan`: ô "Start frame" (tải file lên, không có ô dán link), Prompt, Length 10s, Resolution 480p, Sound on. CHƯA đăng nhập thì nút ghi giá (~$0.70), đăng nhập mới thấy "Free · N left". ⛔ Nút không ghi "Free" → không bấm.
- Chrome trên Mac có extension Claude ở 2 hồ sơ (Profile 1, Profile 12): fal phải đăng nhập ĐÚNG hồ sơ đang nối.
