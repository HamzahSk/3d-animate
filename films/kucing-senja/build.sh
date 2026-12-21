#!/bin/sh
# Kucing Senja — one command from source to finished film.
#   sh films/kucing-senja/build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
LIB=${LEMO_OPUSCAR_HOME:-$ROOT/lemo-opuscar}
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LEMO_OPUSCAR_HOME to the Lemo-Opuscar library folder"; exit 1; }
eval "$(sh "$ROOT/scripts/lemo-env.sh" 2>/dev/null)"
PY="$LIB/.venv/bin/python"

mkdir -p "$HERE/out"
cd "$LIB"
node "$HERE/dump.mjs"
node core/render/events.mjs "$HERE"
"$PY" - "$HERE" <<'PY'
import json, sys
here = sys.argv[1]
tl = json.load(open(f'{here}/timeline.json', encoding='utf-8'))
json.dump(tl['cues'], open(f'{here}/cues.json', 'w', encoding='utf-8'), ensure_ascii=False)
PY
"$PY" core/render/srt.py "$HERE/cues.json" "$HERE/subtitles_id.srt"

node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1920x1080 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/kucing-senja.mp4" 30 1

# poster: the moment the cat crosses the disc
ffmpeg -y -loglevel error -ss 19.6 -i "$HERE/kucing-senja.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "→ $HERE/kucing-senja.mp4"
