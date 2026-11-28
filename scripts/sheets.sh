#!/bin/bash
# usage: sheets.sh <dir> <prefix> [per_sheet]
d=$1; pre=$2; n=${3:-12}
mkdir -p "$d/_parts"
i=0; k=0
for f in $(ls "$d"/*.jpeg 2>/dev/null | sort); do
  sub="$d/_parts/p$((i / n))"; mkdir -p "$sub"; cp "$f" "$sub/"; i=$((i+1))
done
for sub in "$d"/_parts/p*; do
  python3 "$(dirname "$0")/sheet.py" "$sub" "${pre}_$(basename "$sub").jpg" 3 >/dev/null
done
rm -r "$d/_parts"
ls ${pre}_p*.jpg
