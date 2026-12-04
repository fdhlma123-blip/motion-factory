#!/usr/bin/env python3
"""Procedural SFX: whoosh, click, impact, tick."""
import sys, wave
import numpy as np
from pathlib import Path

SR = 24000

def whoosh():
    dur = 0.45
    t = np.linspace(0, dur, int(dur*SR), endpoint=False)
    noise = np.random.randn(len(t))
    env = np.sin(np.pi * t / dur) ** 2
    return noise * env * 0.35

def click():
    dur = 0.04
    t = np.linspace(0, dur, int(dur*SR), endpoint=False)
    env = np.exp(-t * 120)
    return np.sign(np.sin(2*np.pi*1800*t)) * env * 0.35

def impact():
    dur = 0.5
    t = np.linspace(0, dur, int(dur*SR), endpoint=False)
    freq = 70 * np.exp(-t*6)
    phase = 2*np.pi*np.cumsum(freq)/SR
    env = np.exp(-t*5)
    return np.sin(phase) * env * 0.6

def tick():
    dur = 0.15
    t = np.linspace(0, dur, int(dur*SR), endpoint=False)
    env = np.exp(-t*25)
    return (np.sin(2*np.pi*900*t) + 0.4*np.sin(2*np.pi*1500*t)) * env * 0.3

def write(samples, path):
    peak = max(1e-6, np.max(np.abs(samples)))
    samples = samples / peak * 0.8
    int16 = (samples * 32767).astype(np.int16)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(int16.tobytes())

def main():
    out_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, gen in [('whoosh', whoosh), ('click', click), ('impact', impact), ('tick', tick)]:
        p = out_dir / f"sfx-{name}.wav"
        write(gen(), p)
        print(f"[sfx] {p}")

if __name__ == "__main__":
    main()
