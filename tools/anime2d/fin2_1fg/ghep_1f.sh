#!/usr/bin/env bash
# Ghép cảnh 1F (anh duyệt 18/12): 1F-1 (Friend nén năng lượng) + 1F-2 bản 2 (bắn tia, anh "xuất sắc").
# Cắt: 1F-1 0–2.0s (sau đó ngả tranh đen trắng) · 1F-2 bỏ 1.0s đầu (quả cầu phập phồng = tụ lực lần 2) + bỏ 3 khung đường trống 2.49–2.60s.
# Giữ tiếng gốc từng clip. Ra out/fin2-1fg/ghep/ + Desktop + Lab (f2-1f mục video, cảnh → xong).
set -e
cd "$(dirname "$0")/../../.."
FF=/d/tools/ffmpeg/ffmpeg; [ -x "$FF" ] || FF=ffmpeg
A=out/fin2-1fg/clip/1F-1-lab.mp4; B=out/fin2-1fg/1f-moi/1F-2b.mp4
O=out/fin2-1fg/ghep; mkdir -p "$O"; OUT="$O/Final 2 - canh 1F (ghep nhap 480p).mp4"
AF='aresample=48000,aformat=channel_layouts=stereo'
"$FF" -v error -y -i "$A" -i "$B" -filter_complex "\
[0:v]trim=0:2.0,setpts=PTS-STARTPTS,scale=848:480,setsar=1,fps=12,fps=24[v0];[0:a]atrim=0:2.0,asetpts=PTS-STARTPTS,$AF[a0];\
[1:v]trim=1.0:2.48,setpts=PTS-STARTPTS,scale=848:480,setsar=1,fps=24[v1];[1:a]atrim=1.0:2.48,asetpts=PTS-STARTPTS,$AF[a1];\
[1:v]trim=start=2.605,setpts=PTS-STARTPTS,scale=848:480,setsar=1,fps=24[v2];[1:a]atrim=start=2.605,asetpts=PTS-STARTPTS,$AF[a2];\
[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "✅ $OUT"
