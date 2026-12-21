#!/bin/sh
# Install the Lemo-Opuscar library and the sandbox tooling this repo's films need.
#   sh scripts/setup-lemo-opuscar.sh
#
# The skill and plugin themselves are already vendored in the repo
# (.opencode/skills/lemo-opuscar, plugins/lemo-opuscar, .claude-plugin). This script fetches the
# style library they hand over to, and the two binaries the sandbox cannot get from apt:
# ffmpeg 9 (static, from the imageio-ffmpeg wheel) and a headless Chromium (npm).
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
LIB="$ROOT/lemo-opuscar"
VENDOR="$ROOT/vendor"
REPO=https://github.com/lemomo-ai/lemo-opuscar.git

 command -v node >/dev/null || { echo "node 20+ is needed"; exit 1; }
command -v npm  >/dev/null || { echo "npm is needed"; exit 1; }
command -v python3 >/dev/null || { echo "python 3.11+ is needed"; exit 1; }
command -v unzip >/dev/null || { echo "unzip is needed"; exit 1; } 2>/dev/null || true

# 1 —— the style library (sparse: guides, core/, every STYLE.md; no demo assets, no gallery)
if [ ! -f "$LIB/AGENTS.md" ]; then
  echo "↓ cloning the style library into $LIB"
  git clone --quiet --depth 1 --filter=blob:none --sparse --branch main "$REPO" "$LIB"
  (cd "$LIB" && git sparse-checkout set --no-cone '/*' '!/styles/*/demo/' '!/styleboard/' '!/docs/' \
      '!/styles/*/poster.jpg' '!/styles/*/*.mp4' '!/styles/*/*.srt' && git config lemo.managed true)
fi

# 2 —— node packages (playwright-core, three) + the headless browser
cd "$LIB"
[ -f node_modules/playwright-core/package.json ] || npm install --no-audit --no-fund --loglevel=error
[ -d node_modules/@sparticuz/chromium ] || npm install --no-save --no-audit --no-fund --loglevel=error @sparticuz/chromium

# 3 —— python venv with the core tier
if [ ! -x "$LIB/.venv/bin/python" ]; then
  python3 -m venv "$LIB/.venv"
fi
"$LIB/.venv/bin/python" -m pip install --quiet --disable-pip-version-check \
  -r "$LIB/requirements.txt" brotli

# 4 —— ffmpeg 9 (static) + the ffprobe shim (scripts/ffprobe.py, tracked)
if [ ! -x "$VENDOR/ffmpeg/bin/ffmpeg" ]; then
  echo "↓ ffmpeg (imageio-ffmpeg wheel)"
  TMP=$(mktemp -d)
  ( cd "$TMP" && "$LIB/.venv/bin/python" -m pip download --no-deps -q imageio-ffmpeg && \
    "$LIB/.venv/bin/python" - "$TMP" "$VENDOR" <<'PY'
import glob, os, sys, zipfile
tmp, vendor = sys.argv[1], sys.argv[2]
whl = glob.glob(os.path.join(tmp, 'imageio_ffmpeg*.whl'))[0]
z = zipfile.ZipFile(whl)
name = [n for n in z.namelist() if n.endswith('binaries/ffmpeg-linux-x86_64-v9.0.2')]
if not name:
    name = [n for n in z.namelist() if '/binaries/ffmpeg-linux-x86_64' in n]
data = z.read(name[0])
os.makedirs(os.path.join(vendor, 'ffmpeg', 'bin'), exist_ok=True)
p = os.path.join(vendor, 'ffmpeg', 'bin', 'ffmpeg')
open(p, 'wb').write(data); os.chmod(p, 0o755)
print('ffmpeg →', p, len(data), 'bytes')
PY
  )
  rm -rf "$TMP"
fi
mkdir -p "$VENDOR/ffmpeg/bin"
cp -f "$ROOT/scripts/ffprobe.py" "$VENDOR/ffmpeg/bin/ffprobe"
chmod +x "$VENDOR/ffmpeg/bin/ffprobe"

# 5 —— the NSS libraries the Chromium build needs (Amazon Linux 2023 layer)
if [ ! -f "$VENDOR/al2023/lib/libnss3.so" ]; then
  echo "↓ chromium's NSS libraries"
  "$LIB/.venv/bin/python" - "$LIB" "$VENDOR" <<'PY'
import brotli, io, os, sys, tarfile
lib, vendor = sys.argv[1], sys.argv[2]
src = os.path.join(lib, 'node_modules', '@sparticuz', 'chromium', 'bin', 'al2023.tar.br')
out = os.path.join(vendor, 'al2023')
os.makedirs(out, exist_ok=True)
tarfile.open(fileobj=io.BytesIO(brotli.decompress(open(src, 'rb').read()))).extractall(out)
print('nss →', os.path.join(out, 'lib'))
PY
fi

# 6 —— tell the skill's setup.sh the packages are already there
sig() { cat "$@" 2>/dev/null | cksum | cut -d' ' -f1; }
sig "$LIB/package.json" "$LIB/package-lock.json" > "$LIB/node_modules/.lemo-ok"
echo "$(sig "$LIB/requirements.txt")-$("$LIB/.venv/bin/python" -V 2>&1 | cut -d. -f1,2)" > "$LIB/.venv/.lemo-core"

echo
echo "done. Use it:"
echo "  eval \"\$(sh scripts/lemo-env.sh)\"     # ffmpeg, the browser, LIB on PATH"
echo "  sh films/kucing-senja/build.sh        # render Kucing Senja"
