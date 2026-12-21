"""Generate a quiet, original 90-second ambient science-documentary bed.
Pure Python synthesis; no network, samples, or hosted audio services.
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
SECONDS = 90
OUT = Path(__file__).resolve().parents[1] / "public" / "audio" / "music" / "black-hole-score.wav"


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    rng = random.Random(20261221)
    # A slow D-minor / suspended harmonic bed: sub drone, airy fifths, and sparse high harmonics.
    notes = [36.71, 55.0, 73.42, 110.0, 146.83, 164.81, 220.0, 293.66, 369.99, 440.0]
    phases = [rng.random() * math.tau for _ in notes]
    noise = 0.0
    peak = 0.0
    pcm = bytearray()
    total = RATE * SECONDS
    for n in range(total):
        t = n / RATE
        build = 0.12 + 0.30 * smoothstep(0, 54, t) + 0.20 * smoothstep(66, 88, t)
        fade = min(smoothstep(0, 2.5, t), 1 - smoothstep(87.5, 90, t))
        breath = 0.82 + 0.18 * math.sin(math.tau * t / 14.0)
        tone = 0.0
        for i, f in enumerate(notes):
            vibrato = 1 + 0.002 * math.sin(math.tau * t / (5.3 + i * .14) + phases[i])
            weight = (0.40 if i < 2 else 0.19 if i < 7 else 0.055)
            if i in (5, 7, 8, 9):
                weight *= 0.18 + 0.82 * smoothstep(28 + (i % 3) * 11, 43 + (i % 3) * 11, t)
            tone += weight * math.sin(math.tau * f * vibrato * t + phases[i])
        # Occasional distant heartbeat-like throb and slow, soft filtered noise.
        pulse_phase = (t % 4.2)
        pulse = math.exp(-((pulse_phase - .18) / .19) ** 2) * .085
        white = rng.random() * 2 - 1
        noise = noise * .985 + white * .015
        sample = fade * breath * build * (tone + pulse * math.sin(math.tau * 43 * t) + noise * .018)
        sample = math.tanh(sample * 1.35) * .62
        peak = max(peak, abs(sample))
        pcm.extend(struct.pack("<h", int(max(-1, min(1, sample)) * 32767)))
    with wave.open(str(OUT), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(pcm)
    print(f"Wrote {OUT} ({SECONDS}s, {RATE} Hz mono, peak {peak:.3f})")


if __name__ == "__main__":
    main()
