#!/usr/bin/env bash
# Ghép nháp cảnh 3A: 3A1 (mắt → nhảy → tích lực → lao xuống, loé trắng) → KÝ ỨC chớp (ảnh tĩnh ku-l1, trắng 2 hình + 12 hình hạt phim + trắng 2 hình, lặng tiếng)
# → 3A2 (vụ nổ) → 3A3 (khói tan, đấm lệch, vực, về dạng thường). Giữ tiếng Kling; đoạn ký ức im lặng.
# Cắt: T1 = giây cắt cuối 3A1 (mặc định hết clip), T3 = giây bắt đầu 3A3. KU = số hình ký ức (12 = 0.5s).
# (18/12 tối, anh chê 3A1 heo rừng) 3A1 MỚI = các đoạn SEG của 3A1 cũ (0–1.5s cận mắt) + 3A1b + 3A1c, T1 tự tính = hết đoạn cuối. Thiếu 3A1b/3A1c thì dùng 3A1 cũ như trước.
set -e
cd "$(dirname "$0")/../../.."
D=out/fin2-1fg/3a; O="out/fin2-1fg/ghep/Final 2 - canh 3A (ghep nhap 480p).mp4"
FF=$( [ -x /d/tools/ffmpeg/ffmpeg ] && echo /d/tools/ffmpeg/ffmpeg || command -v ffmpeg ); FP=${FF%ffmpeg}ffprobe
T1=${T1:-7.47}; T3=${T3:-0}; KU=${KU:-12}
KUS=$(awk "BEGIN{print $KU/24}"); WS=$(awk "BEGIN{print 2/24}")
A1=$D/3A1.mp4
# (anh 18/12 tối "nối ngược à, nó lao gần xuống mới có ảnh ký ức" + "xài 3A1b với 1 đoạn nhỏ của 1c thôi, phần đầu 1c k cần thiết") cận mắt → 3A1b nguyên (lao sát hố) → đoạn cuối 3A1c (cắt chớp nhanh → nắm đấm phủ kín → trắng) → ký ức.
#   SEG = các đoạn "file:từ:tới" theo thứ tự (giây trong từng clip).
SEG=${SEG:-"3A1:0:1.5 3A1b:0:4.875 3A1c:2.25:3.75"}   # anh 18/12: 3A1b nguyên + chỉ đoạn cuối 3A1c (bỏ phần đầu), ghép sau 3A1b
if [ -f $D/3A1b.mp4 ] && [ -f $D/3A1c.mp4 ]; then   # ghép 3A1 mới ra file tạm rồi dùng như 3A1 cũ
  A1=$D/_3A1moi.mp4; IN=""; FC=""; CC=""; n=0; T1=0
  for s in $SEG; do IFS=: read f a b <<< "$s"; IN="$IN -i $D/$f.mp4"
    FC="$FC[$n:v]trim=$a:$b,setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[x$n];[$n:a]atrim=$a:$b,asetpts=PTS-STARTPTS,aresample=48000[y$n];"
    CC="$CC[x$n][y$n]"; n=$((n+1)); T1=$(awk "BEGIN{print $T1+$b-$a}"); done
  $FF -v error -y $IN -filter_complex "$FC${CC}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 14 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k $A1
  echo "3A1 mới: $n đoạn, dài $T1 s"
fi
$FF -v error -y -i $A1 -loop 1 -framerate 24 -i $D/ku-l1.png -i $D/3A2.mp4 -i $D/3A3.mp4 \
 -f lavfi -i "color=white:s=848x480:r=24" -f lavfi -i "anullsrc=r=48000:cl=stereo" -filter_complex "\
[0:v]trim=0:$T1,setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[v0];[0:a]atrim=0:$T1,asetpts=PTS-STARTPTS,aresample=48000[a0];\
[4:v]trim=end_frame=2,setpts=PTS-STARTPTS,setsar=1,split[w1][w2];\
[1:v]scale=1000:-2,crop=848:480:(iw-848)/2+n*0.6:(ih-480)/2,noise=alls=28:allf=t,eq=saturation=0.85:brightness=0.03,trim=end_frame=$KU,setpts=PTS-STARTPTS,fps=24,setsar=1[vk];\
[5:a]atrim=0:$(awk "BEGIN{print $KUS+2*$WS}"),asetpts=PTS-STARTPTS[ak];\
[2:v]setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[v2];[2:a]asetpts=PTS-STARTPTS,aresample=48000[a2];\
[3:v]trim=$T3,setpts=PTS-STARTPTS,fps=24,scale=848:480,setsar=1[v3];[3:a]atrim=$T3,asetpts=PTS-STARTPTS,aresample=48000[a3];\
[w1][vk][w2]concat=n=3:v=1:a=0[vm];\
[v0][a0][vm][ak][v2][a2][v3][a3]concat=n=4:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k "$O"
$FP -v error -show_entries format=duration -of csv=p=0 "$O"
