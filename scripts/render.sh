#!/bin/bash
# 分段渲染 60 秒成片（每段 10 秒），再无损拼接并混入音轨。
# 用法：bash scripts/render.sh   （本机 Chrome 可用时，可设 BROWSER=/path/to/chrome）
set -e
cd "$(dirname "$0")/.."
FPS=60; SEG=600; TOTAL=3600
mkdir -p out/parts
EXTRA=""; [ -n "$BROWSER" ] && EXTRA="--browser-executable=$BROWSER"
for ((s=0; s<TOTAL; s+=SEG)); do
  e=$((s+SEG-1)); name=$(printf "out/parts/part_%04d" $s)
  if [ -f "$name.mp4" ]; then echo "skip $name"; continue; fi
  npx remotion render SuijiPromo "$name.tmp.mp4" --frames=$s-$e --muted --codec=h264 --crf=17 --x264-preset=veryfast --concurrency=2 --log=error $EXTRA
  mv "$name.tmp.mp4" "$name.mp4"
done
ls out/parts/part_*.mp4 | sort | sed "s/^/file '..\//; s/$/'/" | sed "s|'../out/parts/|'|" > out/parts/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i out/parts/list.txt -c copy out/video_silent.tmp.mp4 && mv out/video_silent.tmp.mp4 out/video_silent.mp4
ffmpeg -hide_banner -loglevel error -y -i out/video_silent.mp4 -i out/audio/mix_preview.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/suiji-promo.tmp.mp4 && mv out/suiji-promo.tmp.mp4 out/suiji-promo.mp4
echo "done -> out/suiji-promo.mp4"
