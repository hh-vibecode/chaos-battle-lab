#!/bin/bash
# 📊 VIỆC THỨ 2 HẰNG TUẦN (anh 29/11): leaderboard + báo cáo kênh (vidIQ) + lời khuyên → xem ở Studio tab 📊 Kênh (http://localhost:8790)
#   launchd com.memeautobattler.leaderboard (6h30 thứ 2) chạy file này · nút 🔄 Làm lại báo cáo trong Studio cũng chạy file này.
#   Số liệu kênh RIÊNG TƯ → chỉ nằm ở out/bao-cao-kenh/ (gitignore). Tốn ~40 credit vidIQ / lần.
#   Số "ở lại xem" cần Chrome đang mở + tiện ích vidIQ; thiếu thì báo cáo vẫn ra, ghi rõ chỗ thiếu.
cd "$(dirname "$0")/../.." || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH"
PW=$(find "$HOME/.npm/_npx" -maxdepth 3 -type d -name playwright 2>/dev/null | head -1); [ -n "$PW" ] && export NODE_PATH="$(dirname "$PW")"
DAY=${DAY:-$(date +%F)}; mkdir -p "out/bao-cao-kenh/$DAY/raw"
echo "== $(date '+%d/%m %H:%M') 🏆 leaderboard"
node tools/leaderboard/make.js || echo "⚠️ leaderboard lỗi (báo cáo vẫn làm tiếp)"
# Claude bản đi kèm VS Code (mới nhất) — bản /usr/local/bin cũ, chạy ngầm không thấy vidIQ (29/11)
CL=$(ls -d "$HOME"/.vscode/extensions/anthropic.claude-code-*/resources/native-binary/claude 2>/dev/null | sort -V | tail -1); [ -x "$CL" ] || CL=$(command -v claude)
echo "== $(date '+%H:%M') 📊 số liệu kênh + lời khuyên ($CL)"
PROMPT=$(sed "s/{{DAY}}/$DAY/g" tools/kenh/prompt.md)
"$CL" -p "$PROMPT" --permission-mode acceptEdits --max-turns 60 \
  --allowedTools "ToolSearch,mcp__claude_ai_vidIQ__vidiq_channel_analytics,mcp__claude_ai_vidIQ__vidiq_channel_analytics_extended,Read,Write,Bash(node tools/kenh/build.js:*)" 2>&1 | grep -v "^Permission allow rule"
[ -f "out/bao-cao-kenh/$DAY/report.json" ] && echo "✅ $(date '+%H:%M') báo cáo $DAY xong → Studio tab 📊 Kênh" || echo "❌ chưa ra report.json — xem log"
# 🧹 (anh 29/11: "chỉ cần lưu tuần này tuần trước, qua là clear mấy tuần cũ") — giữ 2 báo cáo mới nhất, xoá cũ hơn + bản leaderboard cũ + bình luận thô
KD=out/bao-cao-kenh
ls -d $KD/20??-??-?? 2>/dev/null | sort | awk '{a[NR]=$0} END{for(i=1;i<=NR-2;i++) print a[i]}' | while read d; do rm -rf "$d"; echo "🧹 xoá báo cáo cũ $d"; done
ls $KD/leaderboard-??-??-????.json 2>/dev/null | while read f; do b=$(basename "$f" .json); echo "${b:18:4}-${b:15:2}-${b:12:2} $f"; done | sort | awk '{a[NR]=$0} END{for(i=1;i<=NR-2;i++) print a[i]}' | while read _ f; do rm -f "$f"; done
rm -rf $KD/comments
