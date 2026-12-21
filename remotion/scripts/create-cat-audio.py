"""Create local, deterministic feline-style vocal cues for the Remotion short.

Pure Python/no network. These are original synthesized sound effects (not recordings).
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 48000
OUT = Path(__file__).resolve().parents[1] / "public" / "audio" / "sfx"


def write_wav(name, samples):
    peak = max(max(abs(x) for x in samples), 1e-9)
    gain = min(0.92 / peak, 1.0)
    with wave.open(str(OUT / name), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x * gain)) * 32767)) for x in samples))


def meow():
    rng = random.Random(44)
    duration = 1.03
    result = []
    for n in range(int(RATE * duration)):
        t = n / RATE
        # A two-part plaintive mew: pitch rises into the vowel, then bends down.
        if t < 0.13:
            u = t / 0.13
            amp = math.sin(u * math.pi / 2) ** 1.5
            f0 = 470 + 250 * u
        elif t < 0.68:
            u = (t - 0.13) / 0.55
            amp = 0.78 + 0.18 * math.sin(math.pi * u)
            f0 = 720 - 285 * u + 24 * math.sin(t * 2 * math.pi * 5.2)
        else:
            u = (t - 0.68) / (duration - 0.68)
            amp = max(0, 1 - u) ** 2
            f0 = 435 - 135 * u
        # Formant-weighted harmonic stack approximates a nasal feline vocal tract.
        phase = 0.0
        value = 0.0
        for harmonic in range(1, 18):
            freq = f0 * harmonic
            formant = (0.30 + 1.25 * math.exp(-((freq - 1050) / 720) ** 2)
                       + 0.62 * math.exp(-((freq - 2250) / 850) ** 2))
            value += math.sin(2 * math.pi * harmonic * (f0 * t + 2.1 * t * t)) * formant / (harmonic ** 1.12)
        rasp = (rng.random() * 2 - 1) * (0.035 + 0.035 * math.sin(t * math.pi / duration))
        result.append((value * 0.55 + rasp) * amp)
    write_wav("meow.wav", result)


def purr():
    rng = random.Random(71)
    duration = 3.5
    result = []
    for n in range(int(RATE * duration)):
        t = n / RATE
        envelope = min(1, t / .16, (duration - t) / .22)
        pulse = max(0, math.sin(2 * math.pi * 25.5 * t + .15 * math.sin(2 * math.pi * 1.8 * t))) ** 2.2
        rumble = math.sin(2 * math.pi * 48 * t) * .46 + math.sin(2 * math.pi * 73 * t) * .20
        breath = (rng.random() * 2 - 1) * .055
        result.append(envelope * (pulse * rumble + breath))
    write_wav("purr.wav", result)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    meow()
    purr()
    print("Wrote original local meow and purr effects to", OUT)
