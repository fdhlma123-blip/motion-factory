#!/usr/bin/env python3
"""Arabic TTS with word-level timing, direct ASS output."""
import sys, json, subprocess, os, asyncio
from pathlib import Path
import edge_tts

VOICE_MAP = {
    "saudi-male": "ar-SA-HamedNeural",
    "saudi-female": "ar-SA-ZariyahNeural",
    "egyptian-male": "ar-EG-ShakirNeural",
    "egyptian-female": "ar-EG-SalmaNeural",
    "syrian-male": "ar-SY-LaithNeural",
    "syrian-female": "ar-SY-AmanyNeural",
}

def ass_time(seconds):
    if seconds < 0: seconds = 0
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    cs = int(round((seconds - int(seconds)) * 100))
    if cs == 100: cs = 99
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

def estimate_words(text, duration):
    """Fallback: distribute duration proportionally by char count."""
    tokens = [t for t in text.split() if t]
    if not tokens:
        return []
    weights = [max(1, len(t)) for t in tokens]
    total = sum(weights)
    words = []
    cursor = 0.0
    for t, w in zip(tokens, weights):
        w_dur = duration * (w / total)
        words.append({"text": t, "start": cursor, "end": cursor + w_dur})
        cursor += w_dur
    return words

async def gen_scene(text, voice, rate, pitch, mp3_path):
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    audio = bytearray()
    words = []
    async for chunk in communicate.stream():
        ctype = chunk.get("type") if isinstance(chunk, dict) else None
        if ctype == "audio":
            audio.extend(chunk["data"])
        elif ctype == "WordBoundary":
            start = chunk["offset"] / 10_000_000
            dur = chunk["duration"] / 10_000_000
            words.append({"text": chunk["text"], "start": start, "end": start + dur})
    mp3_path.write_bytes(bytes(audio))
    return words

def get_duration(mp3):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(mp3)
    ]).decode().strip()
    return float(out)

def main():
    if len(sys.argv) < 2:
        print("usage: tts_arabic.py <project_dir> [voice_key] [rate] [pitch]")
        sys.exit(1)
    proj = Path(sys.argv[1])
    voice_key = sys.argv[2] if len(sys.argv) > 2 else "egyptian-female"
    rate = sys.argv[3] if len(sys.argv) > 3 else "-8%"
    pitch = sys.argv[4] if len(sys.argv) > 4 else "+0Hz"
    voice = VOICE_MAP.get(voice_key, "ar-EG-SalmaNeural")
    print(f"[tts] voice={voice} rate={rate} pitch={pitch}")

    audio_dir = proj / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    storyboard = json.loads((proj / "storyboard.json").read_text(encoding="utf-8"))
    scenes = storyboard["scenes"]

    timeline_scenes = []
    all_words = []  # global {text, start, end, scene_id}
    concat_files = []
    cumulative = 0.0

    for scene in scenes:
        narration = scene.get("narration") or f"مشهد {scene['id']}"
        mp3 = audio_dir / f"scene-{scene['id']:02d}.mp3"
        print(f"[tts] scene {scene['id']}: {narration[:50]}...")
        words = asyncio.run(gen_scene(narration, voice, rate, pitch, mp3))
        dur = get_duration(mp3)
        if not words:
            print(f"[tts]   no WordBoundary — proportional fallback")
            words = estimate_words(narration, dur)
        print(f"[tts]   dur={dur:.2f}s words={len(words)}")

        for w in words:
            all_words.append({
                "text": w["text"],
                "start": cumulative + w["start"],
                "end": cumulative + w["end"],
                "scene_id": scene["id"],
                "scene_start": cumulative,
                "scene_end": cumulative + dur,
            })

        timeline_scenes.append({
            "id": scene["id"],
            "type": scene["type"],
            "start": round(cumulative, 3),
            "end": round(cumulative + dur, 3),
            "duration": round(dur, 3),
            "narration": narration,
        })
        concat_files.append(mp3)
        cumulative += dur

    # Concatenate audio
    concat_txt = audio_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.resolve()}'" for p in concat_files), encoding="utf-8")
    subprocess.check_call([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0",
        "-i", str(concat_txt), "-c", "copy", str(audio_dir / "voice.mp3")
    ])

    # Write ASS with word-level cumulative reveal
    write_ass(all_words, audio_dir / "voice.ass", scenes)

    # Write timeline
    timeline = {"total": round(cumulative, 3), "scenes": timeline_scenes}
    (proj / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"[tts] DONE total={cumulative:.2f}s words={len(all_words)}")

def write_ass(all_words, ass_path, scenes):
    PLAY_X, PLAY_Y = 1080, 1920
    FONT_SIZE = 56
    MARGIN_V = 240  # 240px from bottom
    lines = [
        "[Script Info]",
        "ScriptType: v4.00+",
        f"PlayResX: {PLAY_X}",
        f"PlayResY: {PLAY_Y}",
        "WrapStyle: 0",
        "ScaledBorderAndShadow: yes",
        "YCbCr Matrix: TV.709",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Default,Noto Naskh Arabic,{FONT_SIZE},&H00FFFFFF,&H000000FF,&H00101010,&H80000000,-1,0,0,0,100,100,0,0,1,3,2,2,80,80,{MARGIN_V},1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]

    # Group by scene, each scene resets cumulative text
    by_scene = {}
    for w in all_words:
        by_scene.setdefault(w["scene_id"], []).append(w)

    for scene_id in sorted(by_scene.keys()):
        scene_words = by_scene[scene_id]
        if not scene_words:
            continue
        scene_end = scene_words[-1]["scene_end"]
        for i, w in enumerate(scene_words):
            start = w["start"]
            end = scene_words[i + 1]["start"] if i + 1 < len(scene_words) else scene_end
            visible = " ".join(x["text"] for x in scene_words[: i + 1])
            # Escape ASS special chars
            safe = visible.replace("{", "\\{").replace("}", "\\}").replace("\n", " ")
            lines.append(
                f"Dialogue: 0,{ass_time(start)},{ass_time(end)},Default,,0,0,0,,{{\\fad(60,0)}}{safe}"
            )

    ass_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"[tts] wrote {ass_path}")

if __name__ == "__main__":
    main()
