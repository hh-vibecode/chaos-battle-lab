Bạn đang chạy NGẦM (không có người) để làm BÁO CÁO KÊNH YouTube hằng tuần cho anh Hải (kênh Memes In The Multiverse, channelId `UCAALwa1JAm5MtT-PVXvSOfA`).
Hôm nay: {{DAY}}. Thư mục báo cáo: `out/bao-cao-kenh/{{DAY}}/` (số liệu thô vào `raw/`). Chỉ ghi file trong thư mục đó. Không git, không sửa file nào khác, không hỏi lại.
Chỉ dùng đúng các lệnh gọi dưới đây (~55 credit vidIQ). Tool vidIQ có thể đang ẩn: nạp bằng ToolSearch `select:mcp__claude_ai_vidIQ__vidiq_channel_analytics,mcp__claude_ai_vidIQ__vidiq_channel_analytics_extended` trước. Thư mục raw có file cũ thì GHI ĐÈ bằng số mới. Mỗi kết quả tool: lưu NGUYÊN VĂN JSON trả về (Write) vào đúng tên file.

1. `vidiq_channel_analytics` channelId trên, dimensions `["day"]`, metrics `["views","engagedViews","estimatedMinutesWatched","subscribersGained","subscribersLost","likes","comments","shares","estimatedRevenue"]`,
   startDate = {{DAY}} trừ 17 ngày, endDate = {{DAY}} → `raw/daily.json`.
   D = ngày CUỐI trong rows. Tuần này W = D−6 … D. Tuần trước P = D−13 … D−7.
2. `vidiq_channel_analytics` report `traffic_sources`, startDate/endDate = W → `raw/traffic-this.json`; = P → `raw/traffic-prev.json`.
3. `vidiq_channel_analytics` report `top_videos`, startDate/endDate = W, metrics `["views","engagedViews","averageViewPercentage","subscribersGained","likes","comments","shares"]`, maxResults 15 → `raw/top-this.json`.
4. `vidiq_channel_analytics_extended` report `shorts_stayed_to_watch`, channelId trên, startDate = đầu W, endDate = D+1 (ngày cuối KHÔNG tính) → `raw/stw-this.json` (chỉ trang đầu).
   Tương tự cho P (endDate = D−6) → `raw/stw-prev.json`. Trả về `processing` thì gọi lại bằng jobId. Lỗi `extension_not_connected` / lỗi khác → ghi `{"result":null,"error":"<lỗi>"}` vào file đó rồi đi tiếp (KHÔNG gọi vidiq_connect_extension).
4b. 🇺🇸 (anh cần view MỸ) `vidiq_channel_analytics` report `audience_geography`, maxResults 10, W → `raw/geo-this.json`; P → `raw/geo-prev.json`.
   `vidiq_channel_analytics` dimensions `["video"]`, filters `country==US`, metrics `["views","engagedViews","averageViewPercentage"]`, sort `-engagedViews`, maxResults 15, W → `raw/us-videos-this.json`.
5. Chạy `node tools/kenh/build.js {{DAY}}` → đọc bản tóm tắt in ra và `out/bao-cao-kenh/{{DAY}}/report.json` (có cả leaderboard: `lb.matches`, `lb.missing`).
   Nếu có báo cáo tuần trước (thư mục ngày sớm hơn trong `out/bao-cao-kenh/`), đọc `advice.md` của nó để xem lời khuyên tuần trước có tác dụng không.
6. Viết `out/bao-cao-kenh/{{DAY}}/advice.md` bằng TIẾNG VIỆT, gọi người đọc là "anh", câu ngắn, chữ thường dùng, không thuật ngữ khó (cần thì giải thích 1 lần). Đúng 3 mục:
   `## Đánh giá tuần <W> so với <P>` — mở bằng 1 câu kết luận in đậm (tăng / giảm bao nhiêu, vì sao), rồi 3–5 gạch đầu dòng: ở lại xem so với mốc 72% của kênh, lần hiện feed, sub, doanh thu / RPM, chỗ nào đáng chú ý.
   `## Video nào kéo lên, video nào kéo xuống` — Short ở lại xem cao nhất / thấp nhất (chỉ xét Short có ≥5.000 lần hiện), nhóm theo meme / kiểu trận nếu thấy quy luật. Mẫu nhỏ thì nói rõ là chưa đủ kết luận.
   `## Lời khuyên tuần tới` — 3–5 việc cụ thể, làm được, đánh số, mỗi việc 1 câu đậm + lý do bằng số. Việc cuối: leaderboard (bao nhiêu trận mới tính, bao nhiêu Short thiếu kết quả cần anh bổ sung — nêu tên).
   MỤC TIÊU CHÍNH CỦA ANH = VIEW TỪ MỸ: mục Đánh giá phải có 1 gạch về Mỹ (view thật từ Mỹ, % của kênh, hạng, so tuần trước); mục Video có 1 gạch "người Mỹ thích gì" (Short có % view Mỹ cao); Lời khuyên ưu tiên việc kéo view Mỹ.
   Chỉ dùng số có trong report.json / bản tóm tắt; không bịa. Bước 4 lỗi thì nói rõ thiếu số "ở lại xem" và bảo anh mở Chrome rồi bấm 🔄 Làm lại báo cáo trong Studio.
7. Xong: in 1 dòng "✅ báo cáo {{DAY}} xong".
