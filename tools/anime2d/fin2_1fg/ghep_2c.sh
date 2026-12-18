#!/usr/bin/env bash
# Ghép nháp cảnh 2C: C1 (cắt ở 9.2s — đoạn mèo nằm xa đứng hình, C1b cận lại thở dốc) + C1b (nối khung cuối C1, bỏ khung đầu trùng) + C2. Giữ tiếng Kling.
set -e
cd "$(dirname "$0")/../../.."
D=out/fin2-1fg/2c; O="out/fin2-1fg/ghep/Final 2 - canh 2C (ghep nhap 480p).mp4"
FF=/d/tools/ffmpeg/ffmpeg
$FF -v error -y -i $D/C1.mp4 -i $D/C1b.mp4 -i $D/C2.mp4 -filter_complex "\
[0:v]trim=0:9.2,setpts=PTS-STARTPTS,fps=24,setsar=1[v0];[0:a]atrim=0:9.2,asetpts=PTS-STARTPTS,afade=t=out:st=9.1:d=0.1[a0];\
[1:v]trim=0.042,setpts=PTS-STARTPTS,fps=24,setsar=1[v1];[1:a]atrim=0.042,asetpts=PTS-STARTPTS[a1];\
[2:v]setpts=PTS-STARTPTS,fps=24,setsar=1[v2];[2:a]asetpts=PTS-STARTPTS[a2];\
[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -c:a aac -b:a 192k "$O"
/d/tools/ffmpeg/ffprobe -v error -show_entries format=duration -of csv=p=0 "$O"
