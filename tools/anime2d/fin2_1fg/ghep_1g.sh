#!/usr/bin/env bash
# Ghép cảnh 1G (anh 18/12): C1 (chắn + cắn tay + sét) → C2 (biến thân titan) → C4 (đỡ tia, xẻ đôi) → C5 (tay cháy, nổ loé sáng, biến mất).
# C2 / C4 / C5 đều nối từ khung cuối clip trước (--noi-tu) → lấy clip trước tới hết, bỏ 1 khung đầu clip sau (trùng khung nối).
# C5 cắt ở 8.3s: bỏ đoạn chú chó đứng im chính diện (anh duyệt 1G 18/12).
# GIỮ TIẾNG KLING của từng clip, không lồng gì thêm (anh: "nhớ lấy sound nó, sound m ghép chán lắm").
set -e
cd "$(dirname "$0")/../../.."
FF=/d/tools/ffmpeg/ffmpeg; [ -x "$FF" ] || FF=ffmpeg
D=out/fin2-1fg; O=$D/ghep; mkdir -p "$O"; OUT="$O/Final 2 - canh 1G (ghep nhap 480p).mp4"
AF='aresample=48000,aformat=channel_layouts=stereo'; V='scale=848:480,setsar=1,fps=24'
"$FF" -v error -y -i $D/c1g/c1.mp4 -i $D/1g-moi/C2.mp4 -i $D/1g-moi/C4.mp4 -i $D/1g-moi/C5.mp4 -filter_complex "\
[0:v]$V,setpts=PTS-STARTPTS[v0];[0:a]$AF,asetpts=PTS-STARTPTS[a0];\
[1:v]trim=start=0.042,setpts=PTS-STARTPTS,$V[v1];[1:a]atrim=start=0.042,asetpts=PTS-STARTPTS,$AF[a1];\
[2:v]trim=start=0.042,setpts=PTS-STARTPTS,$V[v2];[2:a]atrim=start=0.042,asetpts=PTS-STARTPTS,$AF[a2];\
[3:v]trim=0.042:8.3,setpts=PTS-STARTPTS,$V[v3];[3:a]atrim=0.042:8.3,asetpts=PTS-STARTPTS,$AF,afade=t=out:st=7.6:d=0.66[a3];\
[v0][a0][v1][a1][v2][a2][v3][a3]concat=n=4:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "✅ $OUT"
