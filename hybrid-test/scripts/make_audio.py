#!/usr/bin/env python3
"""Audio sintetis test hybrid: ambience malam + kentongan TOK di 5.1 dtk + meong 9.4 dtk.
Menulis hybrid-test/assets/audio.wav (10 dtk, 44.1kHz mono). Tanpa dependensi."""
import math, os, random, struct, wave

SR = 44100
DUR = 10.0
N = int(SR * DUR)
random.seed(11)
buf = [0.0] * N

# ambience: jangkrik (chirp 4.2kHz berdenyut) + angin lembut (noise lowpass kasar)
lp = 0.0
for i in range(N):
    t = i / SR
    chirp = math.sin(2 * math.pi * 4200 * t) * max(0.0, math.sin(2 * math.pi * 13 * t)) ** 3 * 0.018
    lp += 0.02 * ((random.random() * 2 - 1) - lp)
    buf[i] += chirp + lp * 0.05

def knock(start, gain=0.85):
    """Kentongan kayu: partial inharmonik dengan decay cepat."""
    for f, g, d in [(740, 1.0, 9), (1180, 0.6, 13), (1960, 0.35, 20), (3100, 0.15, 30)]:
        s = int(start * SR)
        for i in range(s, min(N, s + int(0.5 * SR))):
            t = (i - s) / SR
            buf[i] += gain * g * math.sin(2 * math.pi * f * t) * math.exp(-d * t) * 0.5

knock(5.10, 0.9)
knock(5.42, 0.75)

# langkah pelan shot 2 (2-5 dtk)
for k in range(6):
    s = int((2.25 + k * 0.5) * SR)
    for i in range(s, min(N, s + int(0.09 * SR))):
        t = (i - s) / SR
        buf[i] += 0.10 * math.sin(2 * math.pi * 95 * t) * math.exp(-38 * t)

# meong sintetis 9.4 dtk (sweep 620->880->540 Hz)
s = int(9.38 * SR)
for i in range(s, min(N, s + int(0.45 * SR))):
    t = (i - s) / SR
    f = 620 + 320 * math.sin(math.pi * min(1.0, t / 0.45))
    env = math.sin(math.pi * min(1.0, t / 0.45)) ** 1.5
    buf[i] += 0.16 * env * (math.sin(2 * math.pi * f * t) + 0.35 * math.sin(4 * math.pi * f * t))

peak = max(abs(v) for v in buf) or 1.0
scale = 0.89 / peak
out = os.path.join(os.path.dirname(__file__), "..", "assets", "audio.wav")
os.makedirs(os.path.dirname(out), exist_ok=True)
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v * scale)) * 32767)) for v in buf))
print("wrote", os.path.normpath(out))
