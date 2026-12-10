#!/usr/bin/env bash
# Turn a raw AI-generated video into a Focus Buddy clip:
#   8 fps (hand-drawn feel), no audio, H.264, small file.
#
# Usage:
#   scripts/encode-clip.sh <input.mp4> <clip-name> [--boomerang] [--trim SECONDS]
#
#   --boomerang   play forward then backward, so the clip always ends on its first frame
#                 (good for motions that go and come back: eyes closing, head turning)
#   --trim N      keep only the first N seconds (cut off a bad ending)
#
# Example:
#   scripts/encode-clip.sh ~/Desktop/小倉鼠/待機2-閉眼偷睡.mp4 idle-doze --boomerang
#
# Then add the clip name to src/config/clips.ts.
set -euo pipefail

if [ $# -lt 2 ]; then
  sed -n '2,15p' "$0"; exit 1
fi

in="$1"; name="$2"; shift 2
boomerang=0; trim=""
while [ $# -gt 0 ]; do
  case "$1" in
    --boomerang) boomerang=1 ;;
    --trim) trim="$2"; shift ;;
    *) echo "unknown option: $1"; exit 1 ;;
  esac
  shift
done

out="$(cd "$(dirname "$0")/.." && pwd)/public/clips/$name.mp4"
pre="fps=8"
[ -n "$trim" ] && pre="trim=end=$trim,setpts=PTS-STARTPTS,$pre"

if [ "$boomerang" = 1 ]; then
  filter="[0:v]$pre,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,format=yuv420p[v]"
else
  filter="[0:v]$pre,format=yuv420p[v]"
fi

ffmpeg -v error -y -i "$in" -an -filter_complex "$filter" -map "[v]" \
  -c:v libx264 -preset veryfast -crf 26 -movflags +faststart "$out"
echo "wrote $out"
