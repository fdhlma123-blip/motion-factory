#!/usr/bin/env python3
"""Procedural ambient background music. Fast, deterministic, free."""
import sys, wave
import numpy as np
from pathlib import Path

SR = 24000

def chord_pad(freqs, dur, sr=SR):
    t = np.linspace(0, dur, int(dur*sr), endpoint=False)
    audio = np.zeros_like(t)
    for f in freqs:
        audio += np.sin(2*np.pi*f*t)
        audio += 0.25*np.sin(2*np.pi*f*2*t)
        audio += 0.10*np.sin(2*np.pi*f*3*t)
    attack = int(0.08*dur*sr)
    release = int(0.4*dur*sr)
    env = np.ones_like(t)
    env[:attack] = np.linspace(0, 1, attack)
    env[-release:] = np.linspace(1, 0, release)
    return audio * env

def kick(sr=SR):
    dur = 0.18
    t = np.linspace(0, dur, int(dur*sr), endpoint=False)
    freq = 55 * np.exp(-t*15)
    phase = 2*np.pi*np.cumsum(freq)/sr
    env = np.exp(-t*7)
    return np.sin(phase) * env * 0.35

def main():
    total = float(sys.argv[1]) if len(sys.argv) > 1 else 60.0
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("music.wav")

    # Major-7th warm chords: Fmaj7 - Am7 - Cmaj7 - G7 (warm, hopeful)
    F3, A3, C4, E4 = 174.61, 220.00, 261.63, 329.63
    A3, C4, E4, G4 = 220.00, 261.63, 329.63, 392.00
    C3, E3, G3, B3 = 130.81, 164.81, 196.00, 246.94
    G3, B3, D4, F4 = 196.00, 246.94, 293.66, 349.23
    chords = [
        [F3, A3, C4, E4],
        [A3, C4, E4, G4],
        [C3, E3, G3, B3],
        [G3, B3, D4, F4],
    ]

    chord_dur = 3.0
    num = int(np.ceil(total / chord_dur))
    per = int(chord_dur * SR)

    music = np.zeros(int(total * SR))
    for i in range(num):
        start = i * per
        end = min(start + per, len(music))
        if start >= len(music): break
        pad = chord_pad(chords[i % len(chords)], chord_dur, SR)[:end-start]
        music[start:end] += pad * 0.10

    # Soft kick every 1s
    kick_int = int(1.0 * SR)
    ks = kick(SR)
    for i in range(0, len(music) - len(ks), kick_int):
        music[i:i+len(ks)] += ks

    # Gentle fade in/out
    fade = int(1.5 * SR)
    music[:fade] *= np.linspace(0, 1, fade)
    music[-fade:] *= np.linspace(1, 0, fade)

    music = np.tanh(music * 1.8) * 0.7
    music = music / max(1e-6, np.max(np.abs(music))) * 0.5

    int16 = (music * 32767).astype(np.int16)
    with wave.open(str(out), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(int16.tobytes())
    print(f"[music] wrote {out} ({total}s)")

if __name__ == "__main__":
    main()
