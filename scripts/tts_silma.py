#!/usr/bin/env python3
"""Arabic Fusha TTS via SILMA TTS v1 (Apache-2.0)."""
import sys, json, subprocess, os, time
from pathlib import Path

REF_TEXT_DEFAULT = "ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام."

def ass_time(seconds):
    if seconds < 0: seconds = 0
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    cs = int(round((seconds - int(seconds)) * 100))
    if cs == 100: cs = 99
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

def get_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]).decode().strip()
    return float(out)

def estimate_words(text, duration):
    tokens = [t for t in text.split() if t]
    if not tokens:
        return []
    weights = [max(1, len(t)) for t in tokens]
    total = sum(weights)
    words, cursor = [], 0.0
    for t, w in zip(tokens, weights):
        d = duration * (w / total)
        words.append({"text": t, "start": cursor, "end": cursor + d})
        cursor += d
    return words

def write_ass(all_words, ass_path):
    PLAY_X, PLAY_Y = 1080, 1920
    FONT_SIZE = 56
    MARGIN_V = 240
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
    by_scene = {}
    for w in all_words:
        by_scene.setdefault(w["scene_id"], []).append(w)

    for scene_id in sorted(by_scene.keys()):
        sw = by_scene[scene_id]
        if not sw:
            continue
        scene_end = sw[-1]["scene_end"]
        for i, w in enumerate(sw):
            start = w["start"]
            end = sw[i + 1]["start"] if i + 1 < len(sw) else scene_end
            visible = " ".join(x["text"] for x in sw[: i + 1])
            safe = visible.replace("{", "\\{").replace("}", "\\}").replace("\n", " ")
            lines.append(
                f"Dialogue: 0,{ass_time(start)},{ass_time(end)},Default,,0,0,0,,{{\\fad(60,0)}}{safe}"
            )
    ass_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"[silma] wrote {ass_path}")

def main():
    if len(sys.argv) < 2:
        print("usage: tts_silma.py <project_dir> [speed] [nfe_step]")
        sys.exit(1)
    proj = Path(sys.argv[1])
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    nfe = int(sys.argv[3]) if len(sys.argv) > 3 else 16
    ref_url = os.environ.get("SILMA_REF_URL", "").strip()
    ref_text_env = os.environ.get("SILMA_REF_TEXT", "").strip()

    audio_dir = proj / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    storyboard = json.loads((proj / "storyboard.json").read_text(encoding="utf-8"))
    scenes = storyboard["scenes"]

    print("[silma] loading model (first run downloads weights)...", flush=True)
    t0 = time.time()
    from silma_tts.api import SilmaTTS
    from importlib.resources import files
    tts = SilmaTTS(device="cpu", force_tashkeel=True, enable_normalizer=True)
    print(f"[silma] model ready in {time.time()-t0:.1f}s", flush=True)

    if ref_url:
        import urllib.request
        ref_file = audio_dir / "ref.wav"
        urllib.request.urlretrieve(ref_url, ref_file)
        ref_text = ref_text_env or None
        print(f"[silma] custom reference: {ref_url}", flush=True)
    else:
        ref_file = files("silma_tts").joinpath("infer/ref_audio_samples/ar.ref.24k.wav")
        ref_text = REF_TEXT_DEFAULT
        print("[silma] using built-in male Fusha reference", flush=True)

    timeline_scenes, all_words, wav_files = [], [], []
    cumulative = 0.0

    for scene in scenes:
        narration = scene.get("narration") or f"مشهد {scene['id']}"
        wav_path = audio_dir / f"scene-{scene['id']:02d}.wav"
        print(f"[silma] scene {scene['id']}: {narration[:50]}...", flush=True)
        t1 = time.time()
        tts.infer(
            ref_file=str(ref_file),
            ref_text=ref_text,
            gen_text=narration,
            file_wave=str(wav_path),
            seed=42,
            speed=speed,
            nfe_step=nfe,
            remove_silence=True,
            force_tashkeel=True,
        )
        dur = get_duration(wav_path)
        print(f"[silma]   dur={dur:.2f}s in {time.time()-t1:.1f}s", flush=True)

        for w in estimate_words(narration, dur):
            all_words.append({**w, "scene_id": scene["id"],
                              "scene_start": cumulative, "scene_end": cumulative + dur})
        timeline_scenes.append({
            "id": scene["id"], "type": scene["type"],
            "start": round(cumulative, 3), "end": round(cumulative + dur, 3),
            "duration": round(dur, 3), "narration": narration,
        })
        wav_files.append(wav_path)
        cumulative += dur

    concat_txt = audio_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.resolve()}'" for p in wav_files), encoding="utf-8")
    subprocess.check_call([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-ar", "24000", "-ac", "1", "-b:a", "128k", str(audio_dir / "voice.mp3")
    ])

    write_ass(all_words, audio_dir / "voice.ass")
    (proj / "timeline.json").write_text(
        json.dumps({"total": round(cumulative, 3), "scenes": timeline_scenes},
                   indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"[silma] DONE total={cumulative:.2f}s", flush=True)

if __name__ == "__main__":
    main()
