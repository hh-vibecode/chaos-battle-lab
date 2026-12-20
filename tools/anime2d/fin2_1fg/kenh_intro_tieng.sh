# Tiếng BẢN CHỐT intro tên kênh anime (anh 20/12 tối: "kiếm sound gì phù hợp là được, không cần nhạc anime") — chạy SAU kenh_intro.py: thay track tiếng bằng
# riser dồn lên lúc 10 cảnh cắt + tiếng tách nhẹ mỗi cú cắt → chữ đập (super hit + braam) → BÙM huy hiệu → vine boom kính → loé → vút ra. bash tools/anime2d/fin2_1fg/kenh_intro_tieng.sh
set -e
I="$HOME/Desktop/#Meme Battles/Final 2 - INTRO TEN KENH (anime) - 4K.mp4"; T=out/_ki.mp4; A=assets/audio
cuts=(); mix=""; n=8
for i in 1 2 3 4 5 6 7 8 9; do d=$(( i*4*1000/24 )); cuts+=(-i $A/hit_light.mp3); mix="$mix[${n}:a]atrim=0:0.12,afade=t=out:st=0.08:d=0.04,aresample=48000,aformat=channel_layouts=stereo,volume=0.35,adelay=${d}|${d}[c$i];"; n=$((n+1)); done
ffmpeg -v error -y -i "$I" -ss 1.38 -i $A/l2p_riser.mp3 -i $A/se_super_hit.mp3 -i $A/mw_iv_braam.mp3 -i $A/kn_explode_crunch.mp3 -i $A/vine_boom.mp3 -i $A/ep3_shine.mp3 -i $A/l2p_whoosh.mp3 "${cuts[@]}" -filter_complex "\
[1:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.3,atrim=0:1.64,volume=0.8[r];\
[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.9,adelay=1621|1621[s1];\
[3:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=1.1:d=0.25,atrim=0:1.35,volume=0.9,adelay=1650|1650[s2];\
[4:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.75,adelay=2955|2955[s3];\
[5:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.9,adelay=3663|3663[s4];\
[6:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.45,adelay=3800|3800[s5];\
[7:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.75,adelay=4290|4290[s6];\
${mix}[r][s1][s2][s3][s4][s5][s6][c1][c2][c3][c4][c5][c6][c7][c8][c9]amix=inputs=16:normalize=0,apad=whole_dur=5,atrim=0:5,afade=t=out:st=4.85:d=0.15,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -t 5 -movflags +faststart $T
mv -f $T "$I"
