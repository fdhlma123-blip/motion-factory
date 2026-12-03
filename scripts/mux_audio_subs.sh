#!/usr/bin/env bash
set -euo pipefail

PROJ_DIR="${1:?usage: mux_audio_subs.sh <project_dir> <mode>}"
MODE="${2:-preview}"

VIDEO="$PROJ_DIR/output/${MODE}.mp4"
VOICE="$PROJ_DIR/audio/voice.mp3"
SRT="$PROJ_DIR/audio/voice.srt"
OUT="$PROJ_DIR/output/${MODE}-with-audio.mp4"

if [ ! -f "$VOICE" ]; then
  echo "[mux] no voice.mp3 — skipping audio mux"
  cp "$VIDEO" "$OUT" && mv "$OUT" "$VIDEO"
  exit 0
fi

# Detect Arabic font
FONT_NAME="Cairo"
if ! fc-list 2>/dev/null | grep -qi "cairo"; then
  if fc-list 2>/dev/null | grep -qi "noto sans arabic"; then
    FONT_NAME="Noto Sans Arabic"
  elif fc-list 2>/dev/null | grep -qi "noto"; then
    FONT_NAME="Noto Sans"
  fi
fi
echo "[mux] Using font: $FONT_NAME"

# Convert SRT -> ASS
ASS="$PROJ_DIR/audio/voice.ass"
ffmpeg -y -i "$SRT" "$ASS" 2>/dev/null || true

if [ -f "$ASS" ]; then
  echo "[mux] burning Arabic subtitles + muxing audio"
  ffmpeg -y -i "$VIDEO" -i "$VOICE" \
    -vf "subtitles='$ASS':force_style='FontName=${FONT_NAME},FontSize=22,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=3,Outline=3,Shadow=0,Alignment=2,MarginV=80'" \
    -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
    -c:a aac -b:a 192k -shortest \
    "$OUT"
else
  echo "[mux] muxing audio only (no subtitles)"
  ffmpeg -y -i "$VIDEO" -i "$VOICE" \
    -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
fi

mv "$OUT" "$VIDEO"
echo "[mux] done: $VIDEO"
ls -lh "$VIDEO"
