#!/usr/bin/env bash
# Ghép nháp cảnh 3A: 3A1 (mắt → nhảy → tích lực → lao xuống, loé trắng) → KÝ ỨC chớp (ảnh tĩnh ku-l1, trắng 2 hình + 12 hình hạt phim + trắng 2 hình, lặng tiếng)
# → 3A2 (vụ nổ) → 3A3 (khói tan, đấm lệch, vực, về dạng thường). Giữ tiếng Kling; đoạn ký ức im lặng.
# Cắt: T1 = giây cắt cuối 3A1 (mặc định hết clip), T3 = giây bắt đầu 3A3. KU = số hình ký ức (12 = 0.5s).
set -e
cd "$(dirname "$0")/../../.."
D=out/fin2-1fg/3a; O="out/fin2-1fg/ghep/Final 2 - canh 3A (ghep nhap 480p).mp4"
FF=/d/tools/ffmpeg/ffmpeg
T1=${T1:-7.47}; T3=${T3:-0}; KU=${KU:-12}
KUS=$(awk "BEGIN{print $KU/24}"); WS=$(awk "BEGIN{print 2/24}")
$FF -v error -y -i $D/3A1.mp4 -loop 1 -framerate 24 -i $D/ku-l1.png -i $D/3A2.mp4 -i $D/3A3.mp4 \
 -f lavfi -i "color=white:s=848x480:r=24" -f lavfi -i "anullsrc=r=48000:cl=stereo" -filter_complex "\
[0:v]trim=0:$T1,setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[v0];[0:a]atrim=0:$T1,asetpts=PTS-STARTPTS,aresample=48000[a0];\
[4:v]trim=end_frame=2,setpts=PTS-STARTPTS,setsar=1,split[w1][w2];\
[1:v]scale=1000:-2,crop=848:480:(iw-848)/2+n*0.6:(ih-480)/2,noise=alls=28:allf=t,eq=saturation=0.85:brightness=0.03,trim=end_frame=$KU,setpts=PTS-STARTPTS,fps=24,setsar=1[vk];\
[5:a]atrim=0:$(awk "BEGIN{print $KUS+2*$WS}"),asetpts=PTS-STARTPTS[ak];\
[2:v]setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[v2];[2:a]asetpts=PTS-STARTPTS,aresample=48000[a2];\
[3:v]trim=$T3,setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[v3];[3:a]atrim=$T3,asetpts=PTS-STARTPTS,aresample=48000[a3];\
[w1][vk][w2]concat=n=3:v=1:a=0[vm];\
[v0][a0][vm][ak][v2][a2][v3][a3]concat=n=4:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k "$O"
/d/tools/ffmpeg/ffprobe -v error -show_entries format=duration -of csv=p=0 "$O"
