#!/usr/bin/env python3
"""Kucing Senja — score, foley and mix.

Everything is synthesised here with numpy: no sample libraries, no downloads, no
network. The cue map comes from timeline.json (the same numbers the page draws
from) and the foley from events.json (exported by core/render/events.mjs).
"""
import json
import math
import os

import numpy as np
from scipy import signal
import soundfile as sf

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
RNG = np.random.default_rng(20261221)

with open(os.path.join(HERE, 'timeline.json'), encoding='utf-8') as f:
    TL = json.load(f)
with open(os.path.join(HERE, 'events.json'), encoding='utf-8') as f:
    EV = json.load(f)

DUR = float(TL['dur'])
N = int(DUR * SR)
buf = np.zeros((N, 2), dtype=np.float64)


def place(sig, t, gain=1.0, pan=0.0):
    """Add a mono signal at t seconds; pan -1 (left) .. 1 (right), equal power."""
    i = int(round(t * SR))
    if i >= N or len(sig) == 0:
        return
    m = min(len(sig), N - i)
    a = (pan + 1) * math.pi / 4
    buf[i:i + m, 0] += sig[:m] * (gain * math.cos(a))
    buf[i:i + m, 1] += sig[:m] * (gain * math.sin(a))


def tone(freq, dur, partials, decay, attack=0.004):
    n = max(1, int(dur * SR))
    t = np.arange(n) / SR
    out = np.zeros(n)
    for mult, amp in partials:
        out += amp * np.sin(2 * np.pi * freq * mult * t)
    out *= np.minimum(1.0, t / attack)
    out *= np.exp(-t / decay)
    return out


def noise(dur, sos, gain=1.0, decay=None, attack=0.002):
    n = max(1, int(dur * SR))
    x = RNG.standard_normal(n)
    y = signal.sosfilt(sos, x)
    t = np.arange(n) / SR
    y *= np.minimum(1.0, t / attack)
    if decay:
        y *= np.exp(-t / decay)
    return y / (np.max(np.abs(y)) + 1e-9) * gain


def band(lo, hi, order=4):
    return signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], btype='band', output='sos')


def low(lo, order=4):
    return signal.butter(order, lo / (SR / 2), btype='low', output='sos')


def high(hi, order=4):
    return signal.butter(order, hi / (SR / 2), btype='high', output='sos')


# —— the score ————————————————————————————————————————————
for e in TL['score']:
    t, f, d, g, k = e['t'], e['f'], e['d'], e['g'], e['k']
    pan = e.get('pan', 0.0)
    if k == 'marimba':
        sig = tone(f, max(d, 0.9), [(1, 1.0), (3.98, 0.30), (9.2, 0.09)], 0.55)
        click = noise(0.02, band(1800, 5200), 0.10)
        sig[:len(click)] += click
        place(sig, t, g, pan)
    elif k == 'shimmer':
        n = int(max(d, 1.2) * SR)
        tt = np.arange(n) / SR
        s = np.sin(2 * np.pi * f * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.2 * tt))
        place(s * np.exp(-tt / 1.6) * np.minimum(1, tt / 0.4), t, g, pan)
    elif k == 'bass':
        place(tone(f, max(d, 1.2), [(1, 1.0), (2, 0.30), (3, 0.10)], 0.9, attack=0.03), t, g, pan)
    elif k == 'drone':
        n = int(d * SR)
        tt = np.arange(n) / SR
        s = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 1.5 * tt)
        place(s * (0.55 + 0.45 * np.sin(2 * np.pi * 0.7 * tt)) * np.minimum(1, tt / 0.5), t, g, pan)
    elif k == 'shaker':
        place(noise(0.07, band(5200, 9000), 1.0, decay=0.03), t, g, pan)

# —— the foley ——————————————————————————————————————————————
def step(pan):
    n = int(0.11 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 165 * t) * np.exp(-t / 0.035)
    wash = signal.sosfilt(low(900), RNG.standard_normal(n)) * np.exp(-t / 0.05)
    wash /= np.max(np.abs(wash)) + 1e-9
    return body * 0.8 + wash * 0.5


def splash(pan, dur=0.8, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = RNG.standard_normal(n)
    sos = low(2600)
    y = signal.sosfilt(sos, x)
    y *= np.exp(-t / (dur * 0.45))
    y /= np.max(np.abs(y)) + 1e-9
    return y * gain


def plop(pan):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 400 * np.exp(-t / 0.05) + 90
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-t / 0.06)


def hit():
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    low_ = np.sin(2 * np.pi * 66 * t) * np.exp(-t / 0.28)
    crash = signal.sosfilt(high(2600), RNG.standard_normal(n)) * np.exp(-t / 0.55)
    crash /= np.max(np.abs(crash)) + 1e-9
    return low_ * 1.4 + crash * 0.5


for e in EV['ev']:
    t, kind = e['t'], e['type']
    pan = max(-1.0, min(1.0, (e.get('x', 960) / 1920 - 0.5) * 1.6)) if e.get('x') else 0.0
    if kind == 'step':
        place(step(pan), t, 0.55, pan)
    elif kind == 'splash':
        place(splash(pan, 0.9, 1.0), t, 0.85, pan)
        place(plop(pan), t, 0.5, pan)
    elif kind == 'plop':
        place(plop(pan), t, 0.7, pan)
        place(splash(pan, 0.3, 0.5), t, 0.4, pan)
    elif kind == 'flesh':
        place(splash(pan, 0.35, 0.7), t, 0.5, pan)
    elif kind == 'hit':
        place(hit(), t, 0.9, 0.0)

# —— balance ——————————————————————————————————————————————
peak = np.max(np.abs(buf))
if peak > 0:
    buf *= 0.89 / peak
# a gentle bus compression, then a limiter-ish tanh so the limiter in mux.sh has less to do
buf = np.tanh(buf * 1.6) / 1.6
rms = np.sqrt(np.mean(buf ** 2))
print(f'mix: peak {np.max(np.abs(buf)):.3f}  rms {rms:.4f}  ({20 * math.log10(rms + 1e-9):.1f} dBFS)')

out = os.path.join(HERE, 'out', 'mix.wav')
os.makedirs(os.path.dirname(out), exist_ok=True)
sf.write(out, buf.astype(np.float32), SR, subtype='PCM_16')
print('wrote', out)
