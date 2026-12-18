#!/bin/bash
# đưa key lên Lab: day-key.sh n01 n02 …
R=$(cd "$(dirname "$0")/../../.." && pwd); cd "$R/out/fin2-1fg"; LAB=$(ls -d "$R"/../meme-anime-lab "$R"/../#meme-anime-lab 2>/dev/null | head -1)/lab/studio.js
for k in "$@"; do n=${k#n}; f=key2/$k.png; [ -f $f ] || { echo "thiếu $k"; continue; }
  ffmpeg -v error -y -i $f -q:v 3 up/$k.jpg
  c=f2-1g; [ $((10#$n)) -le 7 ] && c=f2-1f
  node "$LAB" dua $c mg-$n up/$k.jpg --ten "Key $n" --ghi "GPT · nét manga tô màu" 2>&1 | grep -v "tải lên" ; echo "↑ $c mg-$n"
done
