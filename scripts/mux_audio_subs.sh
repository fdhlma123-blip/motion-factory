#!/usr/bin/env bash
set -euo pipefail

PROJ_DIR="${1:?usage: mux_audio_subs.sh <project_dir> <mode>}"
MODE="${2:-preview}"

VIDEO="$PROJ_DIR/output/${MODE}.mp4"
VOICE="$PROJ_DIR/audio/voice.mp3"
MUSIC="$PROJ_DIR/audio/music.wav"
ASS="$PROJ_DIR/audio/voice.ass"
TIMELINE="$PROJ_DIR/timeline.json"
SFX_DIR="$PROJ_DIR/audio/sfx"
OUT="$PROJ_DIR/output/${MODE}-mixed.mp4"

[ -f "$VOICE" ] || { echo "[mux] no voice"; exit 0; }

# Music
if [ ! -f "$MUSIC" ]; then
  DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$VOICE")
  echo "[mux] music for ${DUR}s"
  python3 scripts/gen_music.py "$DUR" "$MUSIC"
fi

# SFX
if [ ! -d "$SFX_DIR" ]; then
  python3 scripts/gen_sfx.py "$SFX_DIR"
fi

# Build filter graph
FILTER=$(python3 scripts/build_filter.py "$PROJ_DIR")

# Inputs: video, voice, music, then one whoosh per transition
INPUTS=(-i "$VIDEO" -i "$VOICE" -i "$MUSIC")
NUM_SFX=$(( $(python3 -c "import json;print(len(json.load(open('$TIMELINE'))['scenes']))") - 1 ))
for _ in $(seq 1 $NUM_SFX); do
  INPUTS+=(-i "$SFX_DIR/sfx-whoosh.wav")
done

# Add subtitles if present
if [ -f "$ASS" ]; then
  FILTER="[0:v]subtitles='${ASS}':fontsdir='/usr/share/fonts'[vout];$FILTER"
  V_MAP="[vout]"
else
  V_MAP="0:v"
fi

echo "[mux] full mix: voice + ducked music + ${NUM_SFX} whooshes"
echo "[mux] filter: $FILTER"
ffmpeg -y "${INPUTS[@]}" -filter_complex "$FILTER" \
  -map "$V_MAP" -map "[aout]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest "$OUT"

mv "$OUT" "$VIDEO"
echo "[mux] done"
ls -lh "$VIDEO"
