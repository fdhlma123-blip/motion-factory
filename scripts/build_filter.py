#!/usr/bin/env python3
"""Build FFmpeg filter_complex for voice + ducked music + whoosh SFX.
Robust version: normalizes all audio to mono 48kHz before mixing,
uses adelay=ms:all=1 for mono compatibility, and avoids unconnected outputs.
"""
import json, sys

proj = sys.argv[1]
tl = json.load(open(f"{proj}/timeline.json"))
scenes = tl["scenes"]

MUSIC_VOL = 0.20
DUCK_THRESH = 0.04
DUCK_RATIO = 10
DUCK_ATTACK = 20
DUCK_RELEASE = 600
SFX_VOL = 0.60
TARGET_SR = 48000
FMT = "sample_fmts=fltp:sample_rates=48000:channel_layouts=mono"

f = []

# Voice → normalize → split into (mix, sidechain-control)
f.append(
    f"[1:a]aresample={TARGET_SR},aformat={FMT},"
    f"asplit=2[voice_mix][voice_sc]"
)

# Music → normalize → sidechain with voice_sc
f.append(f"[2:a]aresample={TARGET_SR},aformat={FMT}[music_norm]")
f.append(
    f"[music_norm][voice_sc]sidechaincompress="
    f"threshold={DUCK_THRESH}:ratio={DUCK_RATIO}:"
    f"attack={DUCK_ATTACK}:release={DUCK_RELEASE}[music_ducked]"
)
f.append(f"[music_ducked]volume={MUSIC_VOL}[music_quiet]")

# Base: voice + quiet ducked music
f.append("[voice_mix][music_quiet]amix=inputs=2:duration=first:normalize=0[base]")

# Whooshes at scene transitions (adelay=ms:all=1 for mono)
mix = ["[base]"]
for i, s in enumerate(scenes[1:], 1):
    ms = int(s["start"] * 1000)
    idx = 2 + i
    f.append(
        f"[{idx}:a]aresample={TARGET_SR},aformat={FMT},"
        f"adelay={ms}:all=1,volume={SFX_VOL}[sfx{i}]"
    )
    mix.append(f"[sfx{i}]")

mix_str = "".join(mix)
f.append(f"{mix_str}amix=inputs={len(mix)}:duration=first:normalize=0[aout]")

print(";".join(f))
