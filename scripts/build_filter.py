#!/usr/bin/env python3
"""Build FFmpeg filter_complex for voice + ducked music + whoosh SFX.
Uses asplit so voice and music are consumed independently by sidechain + mix.
"""
import json, sys

proj = sys.argv[1]
tl = json.load(open(f"{proj}/timeline.json"))
scenes = tl["scenes"]

MUSIC_VOL = 0.20      # quiet ambient bed
DUCK_THRESH = 0.04    # duck when voice exceeds 4% volume
DUCK_RATIO = 10
DUCK_ATTACK = 20      # ms
DUCK_RELEASE = 600    # ms
SFX_VOL = 0.60

f = []

# 1) Split voice and music each into 2 copies
f.append("[1:a]asplit=2[voice_mix][voice_sc]")
f.append("[2:a]asplit=2[music_full][music_sc]")

# 2) Sidechain: voice_sc controls music_sc → ducked music
f.append(
    f"[music_sc][voice_sc]sidechaincompress="
    f"threshold={DUCK_THRESH}:ratio={DUCK_RATIO}:"
    f"attack={DUCK_ATTACK}:release={DUCK_RELEASE}[music_ducked]"
)

# 3) Apply base music volume to ducked signal
f.append(f"[music_ducked]volume={MUSIC_VOL}[music_quiet]")

# 4) Voice + quiet ducked music → base
f.append("[voice_mix][music_quiet]amix=inputs=2:duration=first:normalize=0[base]")

# 5) Whooshes at each scene transition
mix = ["[base]"]
for i, s in enumerate(scenes[1:], 1):
    ms = int(s["start"] * 1000)
    idx = 2 + i
    f.append(f"[{idx}:a]adelay={ms}|{ms},volume={SFX_VOL}[sfx{i}]")
    mix.append(f"[sfx{i}]")

mix_str = "".join(mix)
f.append(f"{mix_str}amix=inputs={len(mix)}:duration=first:normalize=0[aout]")

print(";".join(f))
