#!/usr/bin/env python3
"""A small ffprobe stand-in backed by ffmpeg.

The static ffmpeg build used here (from the imageio-ffmpeg wheel) ships ffmpeg but no
ffprobe, and core/render/mux.sh plus .github/workflows/lemo-opuscar-render.yml ask ffprobe
for a handful of fields. This shim answers exactly those, by reading ffmpeg's own input
report:

    -show_entries stream=codec_type   → audio | video        (-select_streams a:0 | v:0)
    -show_entries stream=codec_name   → aac | h264 | ...
    -show_entries stream=width|height → 1920 | 1080          (video stream)
    -show_entries stream=r_frame_rate → 30                    (video stream)
    -show_entries format=duration     → 24.000000

Anything it does not understand prints nothing, the way ffprobe would for an empty
selection. Run `ffmpeg -version` is not supported; use ffmpeg directly.
"""
import os
import re
import subprocess
import sys

DUR = re.compile(r'Duration: (\d+):(\d+):(\d+(?:\.\d+)?)')
STREAM = re.compile(
    r'Stream #(\d+):(\d+)(?:\[[^\]]*\])?(?:\([^)]*\))?\s*: (Audio|Video|Subtitle|Data|Attachment): ([^,]+)')
RES = re.compile(r'(?:^|, )(\d{2,5})x(\d{2,5})(?:[,\s]|$)')
FPS = re.compile(r'(\d+(?:\.\d+)?|\d+/\d+) fps')


def _ffmpeg():
    for cand in (
        os.environ.get('FFPROBE_FFMPEG'),
        os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ffmpeg'),
        os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ffmpeg', 'bin', 'ffmpeg'),
    ):
        if cand and os.path.exists(cand):
            return cand
    return 'ffmpeg'          # last resort: whatever is on PATH


FFMPEG = _ffmpeg()


def _report(path):
    """ffmpeg's input report: stream lines plus the container duration."""
    try:
        p = subprocess.run([FFMPEG, '-hide_banner', '-i', path],
                           capture_output=True, text=True, errors='replace')
    except OSError:
        return [], None
    info = p.stderr or ''
    streams = []
    for m in STREAM.finditer(info):
        kind, codec = m.group(3), m.group(4).strip().split()[0]
        line = info[m.start():info.find('\n', m.start())]
        streams.append({
            'index': int(m.group(2)),
            'type': kind.lower(),
            'codec': codec,
            'width': None,
            'height': None,
            'fps': None,
        })
        r = RES.search(line)
        if r:
            streams[-1]['width'], streams[-1]['height'] = int(r.group(1)), int(r.group(2))
        f = FPS.search(line)
        if f:
            streams[-1]['fps'] = f.group(1)
    d = DUR.search(info)
    duration = None
    if d:
        duration = f"{int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3)):.6f}"
    return streams, duration


def _select(streams, spec):
    """spec like 'a:0' / 'v:1' / 'a' → the matching streams, in file order."""
    if not spec:
        return streams
    want, _, n = spec.partition(':')
    out = [s for s in streams if s['type'].startswith(want)]
    if n.isdigit():
        return [out[int(n)]] if int(n) < len(out) else []
    return out


def main(argv):
    show = sel = None
    path = None
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in ('-show_entries', '-select_streams', '-of', '-v', '-loglevel'):
            if a == '-show_entries':
                show = argv[i + 1] if i + 1 < len(argv) else None
            elif a == '-select_streams':
                sel = argv[i + 1] if i + 1 < len(argv) else None
            i += 2
            continue
        if a.startswith('-'):
            i += 1
            continue
        path = a
        i += 1
    if not path or not os.path.exists(path):
        return 0

    streams, duration = _report(path)

    if show == 'format=duration':
        if duration:
            print(duration)
        return 0

    if show and show.startswith('stream='):
        field = show.split('=', 1)[1]
        key = {'codec_type': 'type', 'codec_name': 'codec',
               'width': 'width', 'height': 'height', 'r_frame_rate': 'fps'}.get(field)
        if not key:
            return 0
        for s in _select(streams, sel):
            if s.get(key) is not None:
                print(s[key])
                return 0
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
