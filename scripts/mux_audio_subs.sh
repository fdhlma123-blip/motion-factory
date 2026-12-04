#!/usr/bin/env bash
set -euo pipefail

PROJ_DIR="${1:?usage: mux_audio_subs.sh <project_dir> <mode>}"
MODE="${2:-preview}"

VIDEO="$PROJ_DIR/output/${MODE}.mp4"
VOICE="$PROJ_DIR/audio/voice.mp3"
ASS="$PROJ_DIR/audio/voice.ass"
OUT="$PROJ_DIR/output/${MODE}-with-audio.mp4"

[ -f "$VOICE" ] || { echo "[mux] no voice.mp3 — skipping"; cp "$VIDEO" "$OUT"; mv "$OUT" "$VIDEO"; exit 0; }
[ -f "$ASS" ]   || { echo "[mux] no voice.ass — audio only"; }

# Choose font dir — fonts-noto installed via apt
FONTS_DIR="/usr/share/fonts"
if [ -f ~/.fonts/Cairo.ttf ]; then
  mkdir -p "$PROJ_DIR/audio/fonts"
  cp ~/.fonts/Cairo.ttf "$PROJ_DIR/audio/fonts/" 2>/dev/null || true
fi

if [ -f "$ASS" ]; then
  echo "[mux] burning ASS subtitles + muxing audio"
  ffmpeg -y -i "$VIDEO" -i "$VOICE" \
    -vf "subtitles='${ASS}':fontsdir='${FONTS_DIR}'" \
    -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
    -c:a aac -b:a 192k -shortest \
    "$OUT"
else
  echo "[mux] audio only"
  ffmpeg -y -i "$VIDEO" -i "$VOICE" \
    -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
fi

mv "$OUT" "$VIDEO"
echo "[mux] done: $VIDEO"
ls -lh "$VIDEO"
