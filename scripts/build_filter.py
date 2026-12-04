#!/usr/bin/env python3
"""Build FFmpeg filter_complex for voice+ducked music+SFX."""
import json, sys

proj = sys.argv[1]
tl = json.load(open(f"{proj}/timeline.json"))
scenes = tl["scenes"]
num_sfx = max(0, len(scenes) - 1)

filters = []
# Inputs: [0:v]=video, [1:a]=voice, [2:a]=music, [3..]=whoosh per transition
filters.append("[2:a][1:a]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=400[music_ducked]")
filters.append("[2:a]volume=0.55[music_soft]")

mix_parts = ["[1:a]", "[music_soft]", "[music_ducked]"]
for i, s in enumerate(scenes[1:], 1):
    ms = int(s["start"] * 1000)
    idx = 2 + i
    filters.append(f"[{idx}:a]adelay={ms}:all=1,volume=0.28[sfx{i}]")
    mix_parts.append(f"[sfx{i}]")

mix_str = "".join(mix_parts)
n = len(mix_parts)
filters.append(f"{mix_str}amix=inputs={n}:duration=longest:dropout_transition=0:normalize=0[aout]")
print(";".join(filters))
