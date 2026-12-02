#!/usr/bin/env python3
"""Generate Arabic TTS for a project using edge-tts.
Usage: python scripts/tts_arabic.py <project_dir> [voice]
Outputs: <project_dir>/audio/scene-XX.mp3 + .srt for each scene, plus concatenated voice.mp3 and voice.srt
"""
import sys, json, subprocess, os, asyncio, re
from pathlib import Path

VOICE_MAP = {
    "saudi-male": "ar-SA-HamedNeural",
    "saudi-female": "ar-SA-ZariyahNeural",
    "egyptian-male": "ar-EG-ShakirNeural",
    "egyptian-female": "ar-EG-SalmaNeural",
    "syrian-male": "ar-SY-LaithNeural",
    "syrian-female": "ar-SY-AmanyNeural",
}

def get_mp3_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]).decode().strip()
    return float(out)

def parse_srt_time(t: str) -> float:
    h, m, rest = t.split(":")
    s, ms = rest.split(",")
    return int(h)*3600 + int(m)*60 + int(s) + int(ms)/1000

def shift_srt(srt_text: str, offset: float) -> str:
    """Shift all timestamps in an SRT by offset seconds."""
    def repl(m):
        start = parse_srt_time(m.group(1)) + offset
        end = parse_srt_time(m.group(2)) + offset
        def fmt(x):
            h = int(x // 3600); x -= h * 3600
            mm = int(x // 60); x -= mm * 60
            ss = int(x)
            ms = int((x - ss) * 1000)
            return f"{h:02d}:{mm:02d}:{ss:02d},{ms:03d}"
        return f"{fmt(start)} --> {fmt(end)}"
    return re.sub(r"(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})", repl, srt_text)

def main():
    if len(sys.argv) < 2:
        print("usage: tts_arabic.py <project_dir> [voice_key]")
        sys.exit(1)
    proj = Path(sys.argv[1])
    voice_key = sys.argv[2] if len(sys.argv) > 2 else "saudi-male"
    voice = VOICE_MAP.get(voice_key, "ar-SA-HamedNeural")

    audio_dir = proj / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    storyboard = json.loads((proj / "storyboard.json").read_text(encoding="utf-8"))
    scenes = storyboard["scenes"]

    concat_list = []
    all_srt = []
    timeline_scenes = []
    cumulative = 0.0

    for i, scene in enumerate(scenes):
        narration = scene.get("narration") or scene.get("text") or f"مشهد {scene['id']}"
        mp3 = audio_dir / f"scene-{scene['id']:02d}.mp3"
        srt = audio_dir / f"scene-{scene['id']:02d}.srt"

        print(f"[tts] scene {scene['id']}: {narration[:40]}...")
        asyncio.run(run_edge_tts(narration, voice, mp3, srt))

        if not mp3.exists():
            print(f"[tts] FAILED to generate {mp3}")
            sys.exit(1)

        dur = get_mp3_duration(mp3)
        print(f"[tts]   duration: {dur:.2f}s")

        timeline_scenes.append({
            "id": scene["id"],
            "type": scene["type"],
            "start": round(cumulative, 3),
            "end": round(cumulative + dur, 3),
            "duration": round(dur, 3),
            "narration": narration,
        })

        # Shift scene SRT to global timeline
        if srt.exists():
            shifted = shift_srt(srt.read_text(encoding="utf-8"), cumulative)
            all_srt.append(shifted.strip())

        concat_list.append(mp3)
        cumulative += dur

    # Concatenate all scene MP3s into one voice.mp3
    concat_txt = audio_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.resolve()}'" for p in concat_list), encoding="utf-8")
    voice_mp3 = audio_dir / "voice.mp3"
    subprocess.check_call([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", str(concat_txt), "-c", "copy", str(voice_mp3)
    ])

    # Merge all SRT with global numbering
    merged_srt = []
    for idx, block in enumerate(all_srt, 1):
        lines = block.split("\n", 2)
        if len(lines) >= 3:
            merged_srt.append(f"{idx}\n{lines[1]}\n{lines[2].strip()}")
    (audio_dir / "voice.srt").write_text("\n\n".join(merged_srt), encoding="utf-8")

    # Write timeline.json for Remotion to consume
    timeline = {"total": round(cumulative, 3), "scenes": timeline_scenes}
    (proj / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"[tts] DONE — total duration: {cumulative:.2f}s, voice: {voice_mp3}")
    print(f"[tts] scene durations written to timeline.json")

async def run_edge_tts(text: str, voice: str, mp3: Path, srt: Path):
    proc = await asyncio.create_subprocess_exec(
        "edge-tts",
        "--voice", voice,
        "--text", text,
        "--write-media", str(mp3),
        "--write-subtitles", str(srt),
        stdout=asyncio.subprocess.DEVNULL,
        stderr=asyncio.subprocess.PIPE,
    )
    _, err = await proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"edge-tts failed: {err.decode()}")

if __name__ == "__main__":
    main()
